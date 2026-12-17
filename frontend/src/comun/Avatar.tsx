import type { AvatarDatos } from '@/lib/tipos'
import { cn } from '@/lib/utils'

export const COLORES_AVATAR: Record<string, string> = {
  indigo: '#5b54e0', turquesa: '#12a594', verde: '#2f9e54', naranja: '#e8691b', rosa: '#d6409f', morado: '#9340dd', rojo: '#d9363e', gris: '#6b7086',
}

const regular = (lados: number, r: number, giro = -90) =>
  Array.from({ length: lados }, (_, i) => {
    const a = ((giro + (360 / lados) * i) * Math.PI) / 180
    return `${50 + r * Math.cos(a)},${52 + r * Math.sin(a)}`
  }).join(' ')

const estrella = Array.from({ length: 10 }, (_, i) => {
  const a = ((-90 + 36 * i) * Math.PI) / 180
  const r = i % 2 ? 27 : 44
  return `${50 + r * Math.cos(a)},${52 + r * Math.sin(a)}`
}).join(' ')

const FIGURAS: Record<string, React.ReactNode> = {
  circulo: <circle cx="50" cy="52" r="37" />,
  cuadrado: <rect x="17" y="19" width="66" height="66" rx="10" />,
  triangulo: <polygon points="50,12 91,84 9,84" />,
  pentagono: <polygon points={regular(5, 41)} />,
  hexagono: <polygon points={regular(6, 40)} />,
  estrella: <polygon points={estrella} />,
  rombo: <polygon points="50,9 88,52 50,95 12,52" />,
  octagono: <polygon points={regular(8, 40, -67.5)} />,
}

const ACCESORIOS: Record<string, React.ReactNode> = {
  ninguno: null,
  lentes: <g fill="none" stroke="#1d1b3d" strokeWidth="3"><circle cx="38" cy="52" r="10" /><circle cx="62" cy="52" r="10" /><path d="M48 52h4" /></g>,
  gorra: <g fill="#1d1b3d"><path d="M26 34a24 19 0 0 1 48 0z" /><path d="M70 30h22q0 6-8 6H68z" /></g>,
  audifonos: <g fill="none" stroke="#1d1b3d" strokeWidth="5"><path d="M18 54a32 34 0 0 1 64 0" /><path d="M18 50v14M82 50v14" strokeWidth="10" strokeLinecap="round" /></g>,
  chullo: (
    <g>
      <path d="M22 42C22 8 78 8 78 42l6 22-10-8V42H26v14l-10 8z" fill="#c02636" />
      <path d="M26 36l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6" fill="none" stroke="#facc15" strokeWidth="3" />
      <circle cx="50" cy="12" r="6" fill="#facc15" />
    </g>
  ),
  birrete: <g fill="#1d1b3d"><path d="M50 12 92 27 50 42 8 27z" /><path d="M30 35v10q20 9 40 0V35l-20 7z" /><path d="M86 29v18" stroke="#facc15" strokeWidth="3" /></g>,
  corona: <path d="M26 36 22 12l14 11L50 7l14 16 14-11-4 24z" fill="#facc15" stroke="#a16207" strokeWidth="2" strokeLinejoin="round" />,
}

export function Avatar({ avatar, className }: { avatar: Partial<AvatarDatos>; className?: string }) {
  const { figura = 'circulo', color = 'indigo', accesorio = 'ninguno' } = avatar
  return (
    <svg viewBox="0 0 100 100" className={cn('size-10 shrink-0', className)} aria-hidden>
      <g fill={COLORES_AVATAR[color]} strokeLinejoin="round">{FIGURAS[figura]}</g>
      <g fill="#fff"><circle cx="39" cy="52" r="6" /><circle cx="61" cy="52" r="6" /></g>
      <g fill="#1d1b3d"><circle cx="40" cy="53" r="3" /><circle cx="62" cy="53" r="3" /></g>
      <path d="M41 66q9 8 18 0" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      {ACCESORIOS[accesorio]}
    </svg>
  )
}
