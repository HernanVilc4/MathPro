import { RotateCcw } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { Datos, Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { cliente, useAccion, useDatos } from '@/lib/datos'
import { nota, plural } from '@/lib/formato'
import { cn } from '@/lib/utils'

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
  const guardar = useAccion((enviados: typeof cambios) => api.patch<Parametro[]>('/parametros', Object.fromEntries(Object.entries(enviados).map(([c, v]) => [c, typeof v === 'boolean' ? v : deTexto(v, filas.find((f) => f.clave === c)!.defecto)]))), {
    exito: 'Parámetros guardados', refresca: ['/'], silenciarValidacion: true,
    alTerminar: (filas, enviados) => {
      // Sin esto, el formulario muestra el valor anterior hasta que llega la recarga.
      cliente.setQueryData(['/parametros'], filas)
      // Lo que se escribió mientras se guardaba sigue pendiente.
      setCambios((ahora) => Object.fromEntries(Object.entries(ahora).filter(([c, v]) => v !== enviados[c] && String(v) !== aTexto(filas.find((f) => f.clave === c)!.valor))))
    },
  })
  const error = guardar.error?.campos ?? {}
  const poner = (f: Parametro, v: string | boolean) => {
    const nuevos = { ...cambios, [f.clave]: v }
    // Mientras se guarda, volver al valor anterior también es un cambio.
    if (!guardar.isPending && String(v) === aTexto(f.valor)) delete nuevos[f.clave]
    setCambios(nuevos)
  }
  const pendientes = Object.keys(cambios).length
  return (
    <form className="flex flex-col" onSubmit={(e) => { e.preventDefault(); guardar.mutate(cambios) }}>
      {!general && <p className="mb-5 bg-aviso-suave p-3 font-semibold text-aviso">Son comunes a todas las instituciones: solo la administración general puede cambiarlos.</p>}
      <fieldset disabled={!general}>
        <div className="gap-5 xl:columns-2">
          {[...new Set(filas.map((f) => f.grupo))].map((grupo) => (
            <Panel key={grupo} titulo={grupo} className="mb-5 break-inside-avoid">
              {filas.filter((f) => f.grupo === grupo).map((f) => {
                const cambiado = f.clave in cambios
                const valor = cambios[f.clave] ?? f.valor
                const logico = typeof f.defecto === 'boolean'
                const distinto = !logico && aTexto(valor as Valor) !== aTexto(f.defecto)
                const ayuda = [f.descripcion.startsWith('Porcentaje') && `Es una nota de ${nota(Number(valor))} de 20.`, Array.isArray(f.defecto) && 'Separa con comas.', distinto && `Valor inicial: ${aTexto(f.defecto)}`].filter(Boolean).join(' ')
                const largo = Array.isArray(f.defecto) && typeof f.defecto[0] === 'string'
                return (
                  <Campo
                    key={f.clave} etiqueta={f.descripcion} error={error[f.clave]}
                    ayuda={cambiado ? <span className="font-semibold text-aviso">Sin guardar.{!logico && ` Antes: ${aTexto(f.valor)}`}</span> : ayuda}
                    className={cn('items-center gap-x-2 border-t py-2 *:[label]:text-base *:[label]:font-normal sm:gap-x-3', largo ? 'grid-cols-[minmax(0,1fr)_3.75rem] *:[label]:col-span-2 *:[p]:col-span-2' : 'grid-cols-[minmax(0,1fr)_8rem_3.75rem] gap-y-0 *:[label]:leading-5.5 sm:grid-cols-[minmax(0,1fr)_9.5rem_3.75rem]')}
                  >
                    {(p) => (
                      <>
                        {logico
                          ? <Switch {...p} className="has-[~p]:row-span-2" checked={valor as boolean} disabled={!general} onCheckedChange={(v) => poner(f, v)} />
                          : <Input {...p} required className={cn('font-bold max-sm:px-2 has-[~p]:row-span-2', cambiado && 'border-3 border-aviso')} value={aTexto(valor as Valor)} inputMode={Array.isArray(f.defecto) ? 'text' : 'decimal'} onChange={(e) => poner(f, e.target.value)} />}
                        <span className="flex min-h-11 items-center has-[~p]:row-span-2">
                          {f.descripcion.startsWith('Porcentaje') && <span aria-hidden>%</span>}
                          {distinto && general && <Button type="button" size="icon" variant="ghost" aria-label={`Volver al valor inicial: ${f.descripcion}`} title={`Volver a ${aTexto(f.defecto)}`} onClick={() => poner(f, aTexto(f.defecto))}><RotateCcw /></Button>}
                        </span>
                      </>
                    )}
                  </Campo>
                )
              })}
            </Panel>
          ))}
        </div>
      </fieldset>
      {general && (
        // En pantallas anchas sube a la fila del título; en las demás queda al pie, sobre las pestañas.
        <div className={cn('flex min-h-11 flex-wrap items-center gap-2.5 xl:-order-1 xl:mb-6 xl:-mt-[4.25rem] xl:self-end', pendientes > 0 && 'sticky bottom-20 z-10 bg-background py-2 max-xl:border-t-2 max-xl:border-foreground lg:bottom-0 xl:top-0 xl:bottom-auto xl:-mt-19 xl:mb-4')}>
          <p className={cn('flex-1 text-muted-foreground', pendientes > 0 && 'sr-only')} role="status">{pendientes ? `${pendientes} sin guardar` : 'Todo guardado'}</p>
          {pendientes > 0 && (
            <>
              <Button type="button" variant="outline" className="max-sm:flex-1" onClick={() => setCambios({})}>Descartar</Button>
              <Button type="submit" className="max-sm:flex-1" disabled={guardar.isPending}>{guardar.isPending && <Girando />} Guardar {plural(pendientes, 'cambio')}</Button>
            </>
          )}
        </div>
      )}
    </form>
  )
}

export default function Parametros() {
  const consulta = useDatos<Parametro[]>('/parametros')
  return (
    <>
      <Encabezado titulo="Parámetros"><span className="block xl:max-w-[42rem]">Reglas pedagógicas. Los cambios se aplican desde la siguiente actividad de cada estudiante.</span></Encabezado>
      <Datos consulta={consulta}>{(filas) => <Formulario filas={filas} />}</Datos>
    </>
  )
}
