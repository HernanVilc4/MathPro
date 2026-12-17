import type { DatosVisual } from '@/lib/tipos'
import { corto, marcas } from './util'

type De<T extends DatosVisual['tipo']> = Omit<Extract<DatosVisual, { tipo: T }>, 'tipo' | 'alt'>
const COLORES = ['var(--serie-pos)', 'var(--serie-actual)', 'var(--serie-pre)']

function Marco({ x, series, ejeX, ejeY, titulo, centrado, children }: De<'lineas'> & {
  centrado: boolean
  children: (px: (i: number) => number, py: (v: number) => number, base: number) => React.ReactNode
}) {
  const valores = series.flatMap((s) => s.valores)
  const eje = marcas(Math.min(0, ...valores), Math.max(...valores), 6)
  const [min, max] = [eje[0], eje.at(-1)!]
  const margen = 18 + Math.max(...eje.map((v) => corto(v).length)) * 6.5
  const [ancho, alto, arriba] = [360, 190, series.length > 1 ? 44 : 26]
  const borde = centrado ? 12 : Math.max(12, (x.at(-1)?.length ?? 0) * 3 + 2) // media etiqueta del último punto
  const paso = (ancho - margen - borde) / (centrado ? x.length : Math.max(1, x.length - 1))
  const px = (i: number) => margen + paso * (centrado ? i + 0.5 : i)
  const py = (v: number) => arriba + (alto - arriba - 10) * (1 - (v - min) / (max - min))
  const inclinar = x.some((t) => t.length * 5.6 > paso - 4)
  return (
    <svg viewBox={`0 0 ${ancho} ${alto + (inclinar ? 62 : 22) + (ejeX ? 16 : 0)}`} className="w-full" fill="currentColor" fontSize="10.5">
      {titulo && <text x={ancho / 2} y="12" textAnchor="middle" fontWeight="600" fontSize="11.5">{titulo}</text>}
      {series.length > 1 && series.map((s, i) => (
        <g key={s.nombre} transform={`translate(${margen + i * 110} 28)`}>
          <rect width="12" height="4" y="-5" rx="2" fill={COLORES[i % 3]} />
          <text x="16">{s.nombre}</text>
        </g>
      ))}
      {eje.map((v) => (
        <g key={v}>
          <line x1={margen} x2={ancho - 6} y1={py(v)} y2={py(v)} stroke={v === 0 ? 'currentColor' : 'var(--rejilla)'} strokeOpacity={v === 0 ? 0.5 : 1} />
          <text x={margen - 6} y={py(v) + 3.5} textAnchor="end">{corto(v)}</text>
        </g>
      ))}
      {ejeY && <text transform={`translate(9 ${(arriba + alto) / 2}) rotate(-90)`} textAnchor="middle" opacity="0.8">{ejeY}</text>}
      {children(px, py, py(Math.max(min, 0)))}
      {x.map((t, i) => inclinar
        ? <text key={i} transform={`translate(${px(i) + 3} ${alto + 8}) rotate(-38)`} textAnchor="end">{t}</text>
        : <text key={i} x={px(i)} y={alto + 8} textAnchor="middle">{t}</text>)}
      {ejeX && <text x={(margen + ancho) / 2} y={alto + (inclinar ? 70 : 28)} textAnchor="middle" opacity="0.8">{ejeX}</text>}
    </svg>
  )
}

export function Lineas(v: De<'lineas'>) {
  return (
    <Marco {...v} centrado={false}>
      {(px, py) => v.series.map((s, i) => (
        <g key={s.nombre} stroke={COLORES[i % 3]} fill={COLORES[i % 3]}>
          <polyline points={s.valores.map((y, j) => `${px(j)},${py(y)}`).join(' ')} fill="none" strokeWidth="2" strokeLinejoin="round" />
          {s.valores.map((y, j) => <circle key={j} cx={px(j)} cy={py(y)} r="4" stroke="var(--card)" strokeWidth="1.5" />)}
        </g>
      ))}
    </Marco>
  )
}

export function Barras(v: De<'barras'>) {
  return (
    <Marco {...v} centrado>
      {(px, py, base) => v.series.map((s, k) => s.valores.map((y, j) => {
        const ancho = Math.min(24, (px(1) - px(0) || 60) * 0.62 / v.series.length)
        const x = px(j) + (k - v.series.length / 2) * (ancho + 2) + 1
        const alto = Math.abs(base - py(y))
        return <path key={`${k}-${j}`} d={`M${x} ${base}v${-Math.max(0, alto - 4)}q0 -4 4 -4h${ancho - 8}q4 0 4 4v${Math.max(0, alto - 4)}z`} fill={COLORES[k % 3]} />
      }))}
    </Marco>
  )
}

export function Recta({ min, max, divisiones, puntos }: De<'recta'>) {
  const px = (v: number) => 18 + (324 * (v - min)) / (max - min)
  const total = Math.round((max - min) * divisiones)
  /** Las etiquetas largas de los extremos se corren hacia adentro para no salir de la figura. */
  const centro = (p: { x: number; etiqueta?: string }) => { const mitad = (p.etiqueta?.length ?? 0) * 3.6; return Math.min(360 - mitad, Math.max(mitad, px(p.x))) }
  return (
    <svg viewBox="0 0 360 74" className="w-full" fill="currentColor" fontSize="11.5">
      <line x1="6" x2="354" y1="42" y2="42" stroke="currentColor" strokeWidth="1.5" />
      <path d="M354 42l-7-4v8zM6 42l7-4v8z" />
      {Array.from({ length: total + 1 }, (_, i) => {
        const entero = i % divisiones === 0
        const v = min + i / divisiones
        return (
          <g key={i}>
            <line x1={px(v)} x2={px(v)} y1={entero ? 34 : 38} y2={entero ? 50 : 46} stroke="currentColor" strokeWidth={entero ? 1.5 : 1} />
            {entero && <text x={px(v)} y="66" textAnchor="middle">{corto(v)}</text>}
          </g>
        )
      })}
      {puntos.map((p, i) => (
        <g key={i}>
          <circle cx={px(p.x)} cy="42" r="5.5" fill="var(--primary)" stroke="var(--card)" strokeWidth="2" />
          {p.etiqueta && <text x={centro(p)} y="24" textAnchor="middle" fontWeight="600">{p.etiqueta}</text>}
        </g>
      ))}
    </svg>
  )
}

export function Plano({ rango: [x0, x1, y0, y1], rectas = [], puntos = [] }: De<'plano'>) {
  const lado = Math.min(320 / (x1 - x0), 300 / (y1 - y0))
  const [ancho, alto] = [(x1 - x0) * lado, (y1 - y0) * lado]
  const px = (x: number) => 14 + (x - x0) * lado
  const py = (y: number) => 14 + (y1 - y) * lado
  const salto = (n: number) => Math.max(1, Math.ceil(n / 12))
  const [sx, sy] = [salto(x1 - x0), salto(y1 - y0)]
  const enteros = (a: number, b: number, s: number) => Array.from({ length: Math.floor(b / s) - Math.ceil(a / s) + 1 }, (_, i) => (Math.ceil(a / s) + i) * s)
  const ejeY = Math.min(Math.max(0, y0), y1)
  const ejeX = Math.min(Math.max(0, x0), x1)
  return (
    <svg viewBox={`0 0 ${ancho + 28} ${alto + 28}`} className="mx-auto max-h-96 w-full" fill="currentColor" fontSize="10">
      <defs><clipPath id="plano"><rect x="14" y="14" width={ancho} height={alto} /></clipPath></defs>
      {enteros(x0, x1, sx).map((x) => <line key={`x${x}`} x1={px(x)} x2={px(x)} y1={py(y1)} y2={py(y0)} stroke="var(--rejilla)" />)}
      {enteros(y0, y1, sy).map((y) => <line key={`y${y}`} y1={py(y)} y2={py(y)} x1={px(x0)} x2={px(x1)} stroke="var(--rejilla)" />)}
      <line x1={px(x0)} x2={px(x1)} y1={py(ejeY)} y2={py(ejeY)} stroke="currentColor" strokeWidth="1.4" />
      <line y1={py(y0)} y2={py(y1)} x1={px(ejeX)} x2={px(ejeX)} stroke="currentColor" strokeWidth="1.4" />
      <text x={px(x1) + 2} y={py(ejeY) - 5} fontStyle="italic" textAnchor="middle">x</text>
      <text x={px(ejeX) + 9} y={py(y1) + 3} fontStyle="italic">y</text>
      {enteros(x0, x1, sx).map((x) => x !== 0 && x < x1 && <text key={x} x={px(x)} y={py(ejeY) + 11} textAnchor="middle">{corto(x)}</text>)}
      {enteros(y0, y1, sy).map((y) => y !== 0 && y < y1 && <text key={y} x={px(ejeX) - 4} y={py(y) + 3.5} textAnchor="end">{corto(y)}</text>)}
      <g clipPath="url(#plano)">
        {rectas.map((r, i) => <line key={i} x1={px(x0)} y1={py(r.m * x0 + r.b)} x2={px(x1)} y2={py(r.m * x1 + r.b)} stroke={COLORES[i % 3]} strokeWidth="2.2" />)}
      </g>
      {rectas.map((r, i) => {
        if (!r.etiqueta) return null
        // La etiqueta va donde la recta sale del cuadro, hacia adentro.
        const x = r.m === 0 ? x1 : Math.min(x1, Math.max(((r.m > 0 ? y1 : y0) - r.b) / r.m, x0))
        const y = r.m * x + r.b
        return <text key={i} x={px(x) - 8} y={Math.min(Math.max(py(y) + (r.m > 0 ? 14 : -8) * 1, 24), alto + 8)} textAnchor="end" fontWeight="600" stroke="var(--card)" strokeWidth="3" paintOrder="stroke">{r.etiqueta}</text>
      })}
      {puntos.map((p, i) => (
        <g key={i}>
          <circle cx={px(p.x)} cy={py(p.y)} r="4.5" fill="var(--primary)" stroke="var(--card)" strokeWidth="1.8" />
          {p.etiqueta && <text x={px(p.x) + 7} y={py(p.y) - 7} fontWeight="600" fontSize="11" stroke="var(--card)" strokeWidth="3" paintOrder="stroke">{p.etiqueta}</text>}
        </g>
      ))}
    </svg>
  )
}
