import { RotateCcw, Save } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { Datos, Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { cliente, useAccion, useDatos } from '@/lib/datos'

type Valor = number | boolean | (number | string)[]
interface Parametro { clave: string; grupo: string; descripcion: string; defecto: Valor; valor: Valor }

const aTexto = (v: Valor) => (Array.isArray(v) ? v.join(', ') : String(v))
/** Conserva el tipo del valor por defecto; lo que no se entiende se envía tal cual y el servidor lo explica. */
function deTexto(texto: string, defecto: Valor): unknown {
  const numero = (t: string) => (t.trim() === '' || Number.isNaN(Number(t)) ? t : Number(t))
  if (!Array.isArray(defecto)) return numero(texto)
  const partes = texto.split(',').map((t) => t.trim()).filter(Boolean)
  return typeof defecto[0] === 'number' ? partes.map(numero) : partes
}

function Formulario({ filas }: { filas: Parametro[] }) {
  const general = useUsuario().institucion === null
  const [cambios, setCambios] = useState<Record<string, string | boolean>>({})
  const guardar = useAccion(() => api.patch<Parametro[]>('/parametros', Object.fromEntries(Object.entries(cambios).map(([c, v]) => [c, typeof v === 'boolean' ? v : deTexto(v, filas.find((f) => f.clave === c)!.defecto)]))), {
    exito: 'Parámetros guardados', refresca: ['/'], silenciarValidacion: true,
    alTerminar: (filas) => {
      // Sin esto, el formulario muestra el valor anterior hasta que llega la recarga.
      cliente.setQueryData(['/parametros'], filas)
      setCambios({})
    },
  })
  const error = guardar.error?.campos ?? {}
  const poner = (c: string, v: string | boolean) => setCambios({ ...cambios, [c]: v })
  const pendientes = Object.keys(cambios).length
  return (
    <form onSubmit={(e) => { e.preventDefault(); guardar.mutate() }}>
      {!general && <p className="mb-4 rounded-lg bg-aviso-suave p-3 text-sm text-aviso">Son comunes a todas las instituciones: solo la administración general puede cambiarlos.</p>}
      <fieldset disabled={!general} className="grid items-start gap-6 lg:grid-cols-2">
        {[...new Set(filas.map((f) => f.grupo))].map((grupo) => (
          <Panel key={grupo} titulo={grupo}>
            <div className="grid gap-5">
              {filas.filter((f) => f.grupo === grupo).map((f) => {
                const valor = cambios[f.clave] ?? f.valor
                const distinto = aTexto(valor as Valor) !== aTexto(f.defecto)
                if (typeof f.defecto === 'boolean') {
                  return <label key={f.clave} className="flex items-start justify-between gap-4 text-sm"><span>{f.descripcion}{error[f.clave] && <span className="block text-destructive">{error[f.clave]}</span>}</span><Switch checked={valor as boolean} disabled={!general} onCheckedChange={(v) => poner(f.clave, v)} /></label>
                }
                return (
                  <Campo key={f.clave} etiqueta={f.descripcion} error={error[f.clave]} ayuda={distinto ? `Valor inicial: ${aTexto(f.defecto)}` : Array.isArray(f.defecto) ? 'Separa con comas.' : undefined}>
                    {(p) => (
                      <span className="flex gap-2">
                        <Input {...p} required value={aTexto(valor as Valor)} inputMode={Array.isArray(f.defecto) ? 'text' : 'decimal'} onChange={(e) => poner(f.clave, e.target.value)} />
                        {distinto && <Button type="button" size="icon" variant="ghost" aria-label={`Volver al valor inicial: ${f.descripcion}`} onClick={() => poner(f.clave, aTexto(f.defecto))}><RotateCcw /></Button>}
                      </span>
                    )}
                  </Campo>
                )
              })}
            </div>
          </Panel>
        ))}
      </fieldset>
      {general && (
        <div className="sticky bottom-24 mt-6 flex items-center gap-3 border-2 border-foreground bg-card p-3 lg:bottom-4">
          <p className="flex-1 text-sm text-muted-foreground" role="status">{pendientes ? `${pendientes} sin guardar` : 'Todo guardado'}</p>
          <Button type="button" variant="outline" disabled={!pendientes} onClick={() => setCambios({})}>Descartar</Button>
          <Button type="submit" disabled={!pendientes || guardar.isPending}>{guardar.isPending ? <Girando /> : <Save />} Guardar</Button>
        </div>
      )}
    </form>
  )
}

export default function Parametros() {
  const consulta = useDatos<Parametro[]>('/parametros')
  return (
    <>
      <Encabezado titulo="Parámetros">Reglas pedagógicas y de funcionamiento. Los cambios se aplican desde la siguiente actividad de cada estudiante.</Encabezado>
      <Datos consulta={consulta}>{(filas) => <Formulario filas={filas} />}</Datos>
    </>
  )
}
