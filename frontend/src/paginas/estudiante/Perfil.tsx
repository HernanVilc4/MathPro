import { Lock, Save } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Avatar, COLORES_AVATAR } from '@/comun/Avatar'
import { Encabezado, Panel } from '@/comun/bloques'
import { Datos, Girando } from '@/comun/estados'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha } from '@/lib/formato'
import type { AvatarDatos } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { FormularioClave } from '../CambiarClave'

interface DatosPerfil {
  nombre: string
  codigo: string
  institucion: string
  seccion: string | null
  registro: string
  nivel: number
  avatar: AvatarDatos
  opciones: Record<keyof AvatarDatos, Record<string, number>>
}
const GRUPOS: [keyof AvatarDatos, string][] = [['figura', 'Figura'], ['color', 'Color'], ['accesorio', 'Accesorio']]
const NOMBRES: Record<string, string> = { circulo: 'Círculo', triangulo: 'Triángulo', pentagono: 'Pentágono', hexagono: 'Hexágono', octagono: 'Octágono', audifonos: 'Audífonos', indigo: 'Maíz' }
const nombreDe = (v: string) => NOMBRES[v] ?? v[0].toUpperCase() + v.slice(1)

function Vista({ d }: { d: DatosPerfil }) {
  const [avatar, setAvatar] = useState(d.avatar)
  const guardar = useAccion(() => api.patch('/mi/perfil', { avatar }), { exito: 'Avatar guardado', refresca: ['/mi/perfil', '/mi/inicio'] })
  const cambio = JSON.stringify(avatar) !== JSON.stringify(d.avatar)
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Panel titulo="Mi avatar" descripcion="Las piezas se desbloquean al subir de nivel.">
        <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
          <div className="grid content-start justify-items-center gap-3"><Avatar avatar={avatar} className="size-36" /><Button disabled={!cambio || guardar.isPending} onClick={() => guardar.mutate()}>{guardar.isPending ? <Girando /> : <Save />} Guardar</Button></div>
          <div className="grid gap-5">
            {GRUPOS.map(([clave, titulo]) => (
              <fieldset key={clave}>
                <legend className="mb-2 text-sm font-medium">{titulo}</legend>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(d.opciones[clave]).map(([valor, nivel]) => {
                    const bloqueado = nivel > d.nivel
                    return (
                      <label key={valor} className={cn('grid min-w-20 justify-items-center gap-1 rounded-lg border-2 p-2 text-xs has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50', bloqueado ? 'opacity-60' : 'cursor-pointer hover:border-ring')}>
                        <input type="radio" name={clave} className="sr-only" disabled={bloqueado} checked={avatar[clave] === valor} onChange={() => setAvatar({ ...avatar, [clave]: valor })} />
                        {clave === 'color' ? <span className="size-9 border-2 border-foreground" style={{ background: COLORES_AVATAR[valor] }} /> : <Avatar avatar={{ ...avatar, [clave]: valor }} className="size-10" />}
                        <span className="flex items-center gap-1">{bloqueado && <Lock className="size-3" aria-hidden />}{bloqueado ? `Nivel ${nivel}` : nombreDe(valor)}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
      </Panel>
      <div className="grid gap-6">
        <Panel titulo="Mis datos">
          <dl className="grid gap-3 text-sm">
            {[['Nombre', d.nombre], ['Código', d.codigo], ['Sección', d.seccion ?? 'Sin sección'], ['Institución', d.institucion], ['Desde', fecha(d.registro, 'larga')]].map(([c, v]) => <div key={c} className="flex justify-between gap-4"><dt className="text-muted-foreground">{c}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </dl>
          <p className="mt-4 border-t pt-4 text-sm text-muted-foreground">Guardamos solo lo necesario para acompañar tu aprendizaje: tus respuestas, tu avance y el tiempo que usas la plataforma. No usamos cámara, micrófono ni vemos otras páginas.</p>
        </Panel>
        <Panel titulo="Cambiar contraseña"><FormularioClave /></Panel>
      </div>
    </div>
  )
}

export default function Perfil() {
  const consulta = useDatos<DatosPerfil>('/mi/perfil')
  return <><Encabezado titulo="Mi perfil" /><Datos consulta={consulta}>{(d) => <Vista d={d} />}</Datos></>
}
