import type { DatosVisual, Forma, Relleno } from '@/lib/tipos'
import { sector } from './util'

type De<T extends DatosVisual['tipo']> = Omit<Extract<DatosVisual, { tipo: T }>, 'tipo' | 'alt'>
const TRAZO = { stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round' } as const
const COLOR = 'var(--c3)'

const relleno = (r: Relleno = 'color') => ({
  color: { fill: COLOR, fillOpacity: 0.55 },
  suave: { fill: COLOR, fillOpacity: 0.16 },
  hueco: { fill: 'var(--card)', fillOpacity: 1 },
  ninguno: { fill: 'none' },
})[r]

function extremos(f: Forma): [number, number][] {
  if (f.t === 'circulo' || f.t === 'sector') return [[f.c[0] - f.r, f.c[1] - f.r], [f.c[0] + f.r, f.c[1] + f.r]]
  return f.p
}

export function Geometria({ formas, etiquetas = [] }: De<'geometria'>) {
  const puntos = [...formas.flatMap(extremos), ...etiquetas.map((e) => [e.x, e.y] as [number, number])]
  const xs = puntos.map((p) => p[0])
  const ys = puntos.map((p) => p[1])
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.min(280 / (x1 - x0 || 1), 220 / (y1 - y0 || 1))
  const [ancho, alto] = [(x1 - x0) * k + 60, (y1 - y0) * k + 36]
  const px = (x: number) => 30 + (x - x0) * k
  const py = (y: number) => 18 + (y1 - y) * k
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="mx-auto max-h-72 w-full" style={{ maxWidth: ancho * 1.25 }}>
      {formas.map((f, i) => {
        if (f.t === 'poligono') return <polygon key={i} points={f.p.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')} {...relleno(f.relleno)} {...TRAZO} />
        if (f.t === 'circulo') return <circle key={i} cx={px(f.c[0])} cy={py(f.c[1])} r={f.r * k} {...relleno(f.relleno)} {...TRAZO} />
        if (f.t === 'sector') return <path key={i} d={sector(px(f.c[0]), py(f.c[1]), f.r * k, f.desde, f.hasta, (f.r0 ?? 0) * k)} {...relleno(f.relleno)} {...TRAZO} />
        return <line key={i} x1={px(f.p[0][0])} y1={py(f.p[0][1])} x2={px(f.p[1][0])} y2={py(f.p[1][1])} {...TRAZO} strokeDasharray={f.punteada ? '5 4' : undefined} />
      })}
      {etiquetas.map((e, i) => (
        <text key={i} x={px(e.x)} y={py(e.y) + 4} textAnchor="middle" fontSize="13" fontWeight="600" fill="currentColor" stroke="var(--halo)" strokeWidth="3.5" paintOrder="stroke">{e.texto}</text>
      ))}
    </svg>
  )
}

const Etiqueta = ({ x, y, ancla = 'middle', children }: { x: number; y: number; ancla?: 'start' | 'middle' | 'end'; children?: string }) =>
  children ? <text x={x} y={y} textAnchor={ancla} fontSize="13" fontWeight="600" fill="currentColor" stroke="var(--halo)" strokeWidth="3" paintOrder="stroke">{children}</text> : null

export function Solido({ solido, etiquetas: e = {} }: De<'solido'>) {
  const cara = (fillOpacity: number) => ({ fill: COLOR, fillOpacity, ...TRAZO })
  const oculta = { ...TRAZO, strokeWidth: 1.1, strokeDasharray: '4 4', strokeOpacity: 0.6, fill: 'none' }
  const cuerpos: Record<string, React.ReactNode> = {
    prisma: (
      <>
        <path d="M60 80h120v80H60z" {...cara(0.4)} />
        <path d="M60 80l45-40h120l-45 40z" {...cara(0.2)} />
        <path d="M180 80l45-40v80l-45 40z" {...cara(0.6)} />
        <path d="M60 160l45-40h120M105 120V40" {...oculta} />
        <Etiqueta x={120} y={180}>{e.ancho ?? e.lado}</Etiqueta>
        <Etiqueta x={54} y={124} ancla="end">{e.alto}</Etiqueta>
        <Etiqueta x={210} y={152} ancla="start">{e.fondo}</Etiqueta>
      </>
    ),
    cubo: (
      <>
        <path d="M80 70h90v90H80z" {...cara(0.4)} />
        <path d="M80 70l38-34h90l-38 34z" {...cara(0.2)} />
        <path d="M170 70l38-34v90l-38 34z" {...cara(0.6)} />
        <path d="M80 160l38-34h90M118 126V36" {...oculta} />
        <Etiqueta x={125} y={180}>{e.lado ?? e.ancho}</Etiqueta>
        <Etiqueta x={74} y={119} ancla="end">{e.alto}</Etiqueta>
        <Etiqueta x={196} y={154} ancla="start">{e.fondo}</Etiqueta>
      </>
    ),
    cilindro: (
      <>
        <path d="M70 45v100a65 20 0 0 0 130 0V45" {...cara(0.4)} />
        <ellipse cx="135" cy="45" rx="65" ry="20" {...cara(0.2)} />
        <path d="M70 145a65 20 0 0 1 130 0" {...oculta} />
        <path d="M135 45h65" {...TRAZO} /><circle cx="135" cy="45" r="2.5" fill="currentColor" />
        <Etiqueta x={167} y={41}>{e.radio}</Etiqueta>
        <Etiqueta x={208} y={100} ancla="start">{e.alto}</Etiqueta>
      </>
    ),
    cono: (
      <>
        <path d="M70 145 135 20l65 125a65 20 0 0 1-130 0z" {...cara(0.4)} />
        <path d="M70 145a65 20 0 0 1 130 0M135 20v125" {...oculta} />
        <path d="M135 145h65" {...TRAZO} /><circle cx="135" cy="145" r="2.5" fill="currentColor" />
        <Etiqueta x={167} y={141}>{e.radio}</Etiqueta>
        <Etiqueta x={129} y={98} ancla="end">{e.alto}</Etiqueta>
      </>
    ),
    piramide: (
      <>
        <path d="M55 150 135 20l40 130z" {...cara(0.4)} />
        <path d="M175 150 135 20l85 92z" {...cara(0.62)} />
        <path d="M55 150l45-38h120M100 112l35-92M135 20v111" {...oculta} />
        <Etiqueta x={115} y={170}>{e.ancho ?? e.lado}</Etiqueta>
        <Etiqueta x={129} y={98} ancla="end">{e.alto}</Etiqueta>
        <Etiqueta x={206} y={146} ancla="start">{e.fondo}</Etiqueta>
      </>
    ),
    esfera: (
      <>
        <circle cx="135" cy="98" r="72" {...cara(0.35)} />
        <path d="M63 98a72 20 0 0 0 144 0" {...TRAZO} fill="none" />
        <path d="M63 98a72 20 0 0 1 144 0" {...oculta} />
        <path d="M135 98h72" {...TRAZO} /><circle cx="135" cy="98" r="2.5" fill="currentColor" />
        <Etiqueta x={171} y={93}>{e.radio}</Etiqueta>
      </>
    ),
    prisma_triangular: (
      <>
        <path d="M50 150 95 60l45 90z" {...cara(0.4)} />
        <path d="M140 150 95 60l95-32 45 90z" {...cara(0.6)} />
        <path d="M50 150l95-32h90M145 118 190 28M95 60v90" {...oculta} />
        <Etiqueta x={95} y={170}>{e.ancho ?? e.lado}</Etiqueta>
        <Etiqueta x={90} y={118} ancla="end">{e.alto}</Etiqueta>
        <Etiqueta x={196} y={152} ancla="start">{e.fondo}</Etiqueta>
      </>
    ),
  }
  return <svg viewBox="0 0 280 190" className="mx-auto max-h-60 w-full">{cuerpos[solido]}</svg>
}

/** Proyección oblicua: la cara frontal se ve completa y la profundidad sube hacia la derecha. */
export function Cubos({ alturas }: De<'cubos'>) {
  const [t, d] = [30, 13]
  const filas = alturas.length
  const columnas = Math.max(...alturas.map((f) => f.length))
  const maximo = Math.max(...alturas.flat(), 1)
  const ancho = columnas * t + filas * d + 12
  const alto = maximo * t + filas * d + 30
  const suelo = alto - 24
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="mx-auto max-h-64 w-full" style={{ maxWidth: ancho * 1.9 }} stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">
      {alturas.map((fila, f) => fila.map((h, c) => Array.from({ length: h }, (_, z) => {
        const fondo = filas - 1 - f
        const x = 4 + c * t + fondo * d
        const y = suelo - fondo * d - (z + 1) * t
        return (
          <g key={`${f}-${c}-${z}`}>
            <path d={`M${x} ${y}h${t}v${t}h${-t}z`} fill="color-mix(in srgb, var(--c3) 70%, white)" />
            <path d={`M${x} ${y}l${d} ${-d}h${t}l${-d} ${d}z`} fill="color-mix(in srgb, var(--c3) 30%, white)" />
            <path d={`M${x + t} ${y}l${d} ${-d}v${t}l${-d} ${d}z`} fill="var(--c3)" />
          </g>
        )
      })))}
      <text x={4 + (columnas * t) / 2} y={alto - 7} textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor" stroke="none">▲ Frente</text>
    </svg>
  )
}

export function Vista({ celdas }: De<'vista'>) {
  const t = 26
  const columnas = Math.max(...celdas.map((f) => f.length))
  return (
    <svg viewBox={`-2 -2 ${columnas * t + 4} ${celdas.length * t + 4}`} className="mx-auto max-h-40 w-full" style={{ maxWidth: columnas * t * 1.8 }}>
      {celdas.map((f, i) => f.map((v, j) => v
        ? <rect key={`${i}-${j}`} x={j * t} y={i * t} width={t} height={t} fill={COLOR} fillOpacity="0.55" {...TRAZO} />
        : null))}
    </svg>
  )
}
