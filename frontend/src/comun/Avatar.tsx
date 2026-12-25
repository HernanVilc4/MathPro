import type { AvatarDatos } from '@/lib/tipos'
import { cn } from '@/lib/utils'

/** Las claves están guardadas en la base: «indigo» es hoy el maíz. */
export const COLORES_AVATAR: Record<string, string> = {
  indigo: '#ffc02e', turquesa: '#5cc9d8', verde: '#a9d67c', naranja: '#f59e4b', rosa: '#ff8fb5', morado: '#b79bea', rojo: '#f0736a', gris: '#a9b8bb',
}
const TINTA = '#10262b'

const FIGURAS: Record<string, string> = {
  circulo: 'M100 40a60 60 0 1 0 .1 0z',
  cuadrado: 'M44 44H156V156H44z',
  triangulo: 'M100 34L170 160H30z',
  pentagono: 'M100 32L168 82L142 162H58L32 82z',
  hexagono: 'M100 34L160 67V133L100 166L40 133V67z',
  estrella: 'M100 28L121 74L171 79L133 112L144 161L100 135L56 161L67 112L29 79L79 74z',
  rombo: 'M100 28L168 100L100 172L32 100z',
  octagono: 'M74 38H126L162 74V126L126 162H74L38 126V74z',
}
const ACCESORIOS: Record<string, string> = {
  gorra: 'M56 62Q100 14 144 62H176V72H56z',
  chullo: 'M52 76Q58 26 100 18Q142 26 148 76H160V116H146V84H54V116H40V76z',
  birrete: 'M100 14L172 44L100 74L28 44zM64 62V84Q100 102 136 84V62L100 78zM162 48V86H168V48z',
  corona: 'M52 72V28L76 48L100 22L124 48L148 28V72z',
  audifonos: 'M38 96Q38 26 100 26Q162 26 162 96H172V128H146V96H152Q152 38 100 38Q48 38 48 96H54V128H28V96z',
}

export function Avatar({ avatar, className }: { avatar: Partial<AvatarDatos>; className?: string }) {
  const { figura = 'circulo', color = 'indigo', accesorio = 'ninguno' } = avatar
  return (
    <svg viewBox="16 6 168 172" className={cn('size-10 shrink-0', className)} aria-hidden>
      <g stroke={TINTA} strokeWidth="5" strokeLinejoin="round">
        <path d={FIGURAS[figura]} fill={COLORES_AVATAR[color]} />
        <path d="M82 130Q100 146 118 130" fill="none" />
        {accesorio === 'lentes' && <path d="M66 96H94V122H66zM106 96H134V122H106zM94 106H106" fill="none" />}
        {ACCESORIOS[accesorio] && <path d={ACCESORIOS[accesorio]} fill="#a3154a" strokeWidth="4" />}
      </g>
      <path d="M78 104h10v12h-10zM112 104h10v12h-10z" fill={TINTA} />
    </svg>
  )
}
