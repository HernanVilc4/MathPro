import type { CSSProperties } from 'react'

import type { AvatarDatos } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { ACCESORIOS, COLORES_AVATAR, COMPANEROS, FIGURAS, FONDOS, ROSTROS } from './avatarPiezas'

/** Un avatar guardado antes de que existieran las caras, los compañeros o los fondos sigue sirviendo: lo que falta toma su valor inicial. */
function Personaje({ avatar }: { avatar: Partial<AvatarDatos> }) {
  const { figura = 'circulo', rostro = 'alegre', accesorio = 'ninguno' } = avatar
  return <>{FIGURAS[figura] ?? FIGURAS.circulo}<g className="av-parpadea">{ROSTROS[rostro] ?? ROSTROS.alegre}</g>{ACCESORIOS[accesorio]}</>
}
const color = (avatar: Partial<AvatarDatos>) => ({ '--av': COLORES_AVATAR[avatar.color ?? 'indigo'] ?? COLORES_AVATAR.indigo }) as CSSProperties

/** Solo el personaje: para la barra, el inicio y la ficha del docente. */
export function Avatar({ avatar, className }: { avatar: Partial<AvatarDatos>; className?: string }) {
  return <svg viewBox="0 -7 100 107" className={cn('size-10 shrink-0', className)} style={color(avatar)} aria-hidden><Personaje avatar={avatar} /></svg>
}

/** El personaje con su compañero y su fondo. Salta cada vez que cambia una pieza. */
export function EscenaAvatar({ avatar, className }: { avatar: Partial<AvatarDatos>; className?: string }) {
  return (
    <div className={cn('relative h-full w-full', className)} style={color(avatar)} role="img" aria-label="Así se ve tu avatar">
      {/* El fondo cubre todo el recuadro; el personaje y su compañero siempre entran completos. */}
      <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">{FONDOS[avatar.fondo ?? 'liso'] ?? FONDOS.liso}</svg>
      <svg viewBox="0 0 160 120" className="absolute inset-0 h-full w-full">
        <ellipse cx="80" cy="110" rx="58" ry="5" fill="#10262b" fillOpacity=".28" />
        <g transform="translate(33 14) scale(.94)"><g key={JSON.stringify(avatar)} className="av-salta" style={{ transformOrigin: '50px 96px' }}><g className="av-flota"><Personaje avatar={avatar} /></g></g></g>
        <g transform="translate(112 73) scale(.94)"><g className="av-asoma">{COMPANEROS[avatar.companero ?? 'ninguno']}</g></g>
      </svg>
    </div>
  )
}

/** Miniatura de una pieza, para elegirla. */
export function PiezaAvatar({ parte, valor, avatar, className }: { parte: keyof AvatarDatos; valor: string; avatar: Partial<AvatarDatos>; className?: string }) {
  if (parte === 'fondo') return <svg viewBox="0 0 160 120" className={className} aria-hidden>{FONDOS[valor]}</svg>
  if (parte === 'companero') return <svg viewBox="-1 -1 42 42" className={className} aria-hidden>{COMPANEROS[valor] ?? <path d="M8 32L32 8M20 3a17 17 0 1 0 .1 0z" fill="none" stroke="currentColor" strokeWidth="2.5" />}</svg>
  const base: Partial<AvatarDatos> = parte === 'accesorio' || parte === 'rostro' ? { ...avatar, accesorio: parte === 'rostro' ? 'ninguno' : valor } : { ...avatar, accesorio: 'ninguno' }
  return <Avatar avatar={{ ...base, [parte]: valor }} className={className} />
}
