import { Lock } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Avatar, COLORES_AVATAR } from '@/comun/Avatar'
import { Encabezado } from '@/comun/bloques'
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
const H2 = 'font-heading text-[1.4rem] leading-7 font-extrabold'
/** Cada pieza sola, en un tono: la figura sin cara y el accesorio sin figura. */
const SILUETA: Partial<Record<keyof AvatarDatos, string>> = {
  figura: '[&_path]:fill-foreground [&_g>path]:stroke-foreground',
  accesorio: '[&_g>path:not([fill=none])]:fill-foreground [&_g>path]:stroke-foreground [&_g>path:nth-child(-n+2)]:hidden [&>path]:hidden',
}

function Vista({ d }: { d: DatosPerfil }) {
  const [avatar, setAvatar] = useState(d.avatar)
  const guardar = useAccion(() => api.patch('/mi/perfil', { avatar }), { exito: 'Avatar guardado', refresca: ['/mi/perfil', '/mi/inicio'] })
  const cambio = GRUPOS.some(([c]) => avatar[c] !== d.avatar[c])
  return (
    <>
      <div className="sangre grid border-b-3 border-foreground px-0 max-lg:-mt-6 lg:grid-cols-[2fr_3fr]">
        <div className="grid content-center justify-items-center gap-6 bg-portada px-(--margen) py-7 text-center font-semibold text-portada-texto">
          <Avatar avatar={avatar} className="size-44 lg:size-72" />
          <p className="text-[1.05rem]">Nivel {d.nivel}. Subir de nivel abre piezas nuevas.</p>
        </div>
        <div className="grid min-w-0 gap-5.5 px-(--margen) py-6.5">
          {GRUPOS.map(([clave, titulo]) => (
            <fieldset key={clave} className="min-w-0">
              <legend className="mb-2 text-[1.05rem] font-bold">{titulo}</legend>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(4.4rem,1fr))] gap-2">
                {Object.entries(d.opciones[clave]).map(([valor, nivel]) => {
                  const bloqueado = nivel > d.nivel
                  return (
                    <label key={valor} className={cn('grid min-h-21 content-center justify-items-center gap-1 border-3 bg-card py-1 text-sm leading-4.5 font-semibold tracking-tight has-checked:border-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring', !bloqueado && 'cursor-pointer not-has-checked:hover:border-input')}>
                      <input type="radio" name={clave} className="sr-only" disabled={bloqueado} checked={avatar[clave] === valor} onChange={() => setAvatar({ ...avatar, [clave]: valor })} />
                      {clave === 'color'
                        ? <span className="size-11 border-2 border-foreground" style={{ background: COLORES_AVATAR[valor] }} />
                        : <Avatar avatar={clave === 'figura' ? { figura: valor } : { accesorio: valor }} className={cn('size-11', SILUETA[clave], bloqueado && 'opacity-45')} />}
                      <span className="flex items-center gap-1">{bloqueado && <><Lock className="size-3" aria-hidden /><span className="sr-only">{nombreDe(valor)}: se abre en el </span></>}{bloqueado ? `Nivel ${nivel}` : nombreDe(valor)}</span>
                    </label>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <Button size="lg" className="sm:justify-self-start" disabled={!cambio || guardar.isPending} onClick={() => guardar.mutate()}>{guardar.isPending && <Girando />} Guardar avatar</Button>
        </div>
      </div>
      <div className="grid gap-x-14 gap-y-9 pt-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className={H2}>Mis datos</h2>
          <dl className="mt-3.5 mb-4">
            {[['Nombre', d.nombre], ['Código', d.codigo], ['Sección', d.seccion ?? 'Sin sección'], ['Institución', d.institucion], ['Desde', fecha(d.registro, 'larga')]].map(([c, v]) => <div key={c} className="flex justify-between gap-4 border-t py-3"><dt className="text-muted-foreground">{c}</dt><dd className="min-w-0 text-right font-semibold break-words">{v}</dd></div>)}
          </dl>
          <p className="text-muted-foreground">Guardamos solo lo necesario para acompañar tu aprendizaje: tus respuestas, tu avance y el tiempo que usas la plataforma. No usamos cámara, micrófono ni vemos otras páginas.</p>
        </section>
        <section className="min-w-0"><h2 className={cn(H2, 'mb-3.5')}>Cambiar contraseña</h2><FormularioClave /></section>
      </div>
    </>
  )
}

export default function Perfil() {
  const consulta = useDatos<DatosPerfil>('/mi/perfil')
  return <><Encabezado titulo="Mi perfil">Arma tu avatar con las piezas que ganaste.</Encabezado><Datos consulta={consulta}>{(d) => <Vista d={d} />}</Datos></>
}
