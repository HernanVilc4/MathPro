import { Texto } from '@/comun/Texto'
import type { DatosVisual } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { punto, sector, textoSobre, tonoDe } from './util'

type De<T extends DatosVisual['tipo']> = Omit<Extract<DatosVisual, { tipo: T }>, 'tipo' | 'alt'>
const LLENO = 'var(--serie-pos)'
const VACIO = 'var(--card)'

export function Fraccion({ num, den, forma }: De<'fraccion'>) {
  const unidades = Math.max(1, Math.ceil(num / den))
  const trazo = { stroke: 'currentColor', strokeWidth: 1.2, strokeOpacity: 0.65 }
  const color = (i: number) => ({ fill: i < num ? LLENO : VACIO, fillOpacity: i < num ? 0.85 : 1 })
  if (forma === 'barra') {
    return (
      <svg viewBox={`0 0 304 ${unidades * 54}`} className="w-full">
        {Array.from({ length: unidades * den }, (_, i) => (
          <rect key={i} x={2 + (300 / den) * (i % den)} y={2 + 54 * Math.floor(i / den)} width={300 / den} height="46" {...color(i)} {...trazo} />
        ))}
      </svg>
    )
  }
  const lado = forma === 'circulo' ? 130 : 150
  const columnas = den > 25 ? 10 : den % 5 === 0 ? 5 : Math.ceil(Math.sqrt(den))
  const filas = Math.ceil(den / columnas)
  return (
    <svg viewBox={`0 0 ${unidades * lado} ${lado}`} className="mx-auto max-h-44 w-full">
      {Array.from({ length: unidades * den }, (_, i) => {
        const [u, j] = [Math.floor(i / den), i % den]
        if (forma === 'circulo') {
          return den === 1
            ? <circle key={i} cx={u * lado + 65} cy="65" r="60" {...color(i)} {...trazo} />
            : <path key={i} d={sector(u * lado + 65, 65, 60, 90 - (360 / den) * (j + 1), 90 - (360 / den) * j)} {...color(i)} {...trazo} />
        }
        const t = (lado - 14) / Math.max(columnas, filas)
        return <rect key={i} x={u * lado + 4 + t * (j % columnas)} y={4 + t * Math.floor(j / columnas)} width={t} height={t} {...color(i)} {...trazo} />
      })}
    </svg>
  )
}

export function Tabla({ titulo, columnas, filas }: De<'tabla'>) {
  return (
    <table className="mx-auto border-separate border-spacing-0 overflow-hidden rounded-lg border text-sm">
      {titulo && <caption className="pb-2 font-medium">{titulo}</caption>}
      <thead className="bg-accent text-accent-foreground">
        <tr>{columnas.map((c, i) => <th key={i} scope="col" className="px-4 py-2 text-left font-medium"><Texto linea>{c}</Texto></th>)}</tr>
      </thead>
      <tbody>
        {filas.map((f, i) => (
          <tr key={i} className="bg-card">
            {f.map((c, j) => <td key={j} className={cn('border-t px-4 py-2 tabular-nums', j === 0 && 'font-medium')}><Texto linea>{String(c)}</Texto></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Apila en filas que caben en el platillo (126 de ancho), desde abajo. */
export function apilar({ x, u }: { x: number; u: number }) {
  const bloques = [...Array(x).fill('x'), ...Array(u).fill('1')]
  const anchos = bloques.map((b) => (b === 'x' ? 26 : 17))
  const filas: { b: string; x: number }[][] = [[]]
  let usado = 0
  bloques.forEach((b, i) => {
    if (usado + anchos[i] > 126) { filas.push([]); usado = 0 }
    filas.at(-1)!.push({ b, x: usado })
    usado += anchos[i] + 2
  })
  return filas
}

function Platillo({ cx, ...bloques }: { x: number; u: number; cx: number }) {
  return apilar(bloques).map((fila, f) => {
    const total = fila.at(-1) ? fila.at(-1)!.x + (fila.at(-1)!.b === 'x' ? 26 : 17) : 0
    return fila.map(({ b, x: dx }, i) => {
      const t = b === 'x' ? 26 : 17
      return (
        <g key={`${f}-${i}`} transform={`translate(${cx - total / 2 + dx} ${118 - t - f * 28})`}>
          <rect width={t} height={t} rx="4" fill={b === 'x' ? 'var(--c2)' : 'var(--c4)'} />
          <text x={t / 2} y={t / 2 + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600" fontStyle={b === 'x' ? 'italic' : undefined}>{b}</text>
        </g>
      )
    })
  })
}

export function Balanza({ izq, der, inclinacion = 0 }: De<'balanza'> & { inclinacion?: number }) {
  // Cada fila ocupa 28; si no caben sobre el platillo, la figura crece hacia arriba.
  const extra = Math.max(0, 28 * Math.max(apilar(izq).length, apilar(der).length) - 114)
  return (
    <svg viewBox={`0 ${-extra} 340 ${190 + extra}`} className="w-full">
      <path d="M170 124v48M132 178h76" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <g style={{ transform: `rotate(${inclinacion}deg)`, transformOrigin: '170px 124px', transition: 'transform .5s' }}>
        <path d="M30 124h280" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M18 119h134M188 119h134" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <Platillo {...izq} cx={85} />
        <Platillo {...der} cx={255} />
      </g>
      <circle cx="170" cy="124" r="7" fill="var(--primary)" />
    </svg>
  )
}

export function Baldosas({ x2, x, u }: De<'baldosas'>) {
  const ficha = (n: number, texto: string, clase: string) => Array.from({ length: Math.abs(n) }, (_, i) => (
    <span
      key={`${texto}${i}`}
      className={cn('grid place-items-center rounded-md border-2 font-heading text-sm font-medium text-white italic', clase, n < 0 && 'border-dashed border-white/80')}
      style={{ background: n < 0 ? '#c02636' : texto === '1' ? 'var(--c4)' : texto === 'x' ? 'var(--c2)' : 'var(--c1)' }}
    >
      <span>{n < 0 && '−'}{texto}</span>
    </span>
  ))
  return (
    <div className="flex flex-wrap items-end justify-center gap-1.5">
      {ficha(x2, 'x²', 'size-16')}
      {ficha(x, 'x', 'h-16 w-7')}
      {ficha(u, '1', 'size-7 not-italic')}
    </div>
  )
}

export function Urna({ bolas }: De<'urna'>) {
  const todas = Object.entries(bolas).flatMap(([c, n]) => Array<string>(n).fill(c))
  return (
    <div className="mx-auto w-fit">
      <div className="mx-auto h-2 w-36 rounded-full bg-foreground/60" />
      <div className="flex max-w-60 flex-wrap justify-center gap-1.5 rounded-b-[2.5rem] border-2 border-t-0 border-foreground/60 p-4 pb-5">
        {todas.map((c, i) => (
          <span key={i} title={c} className="grid size-8 place-items-center rounded-full border border-black/25 text-[0.7rem] font-semibold uppercase" style={{ background: tonoDe(c), color: textoSobre(c) }}>
            {c[0]}
          </span>
        ))}
      </div>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        {Object.keys(bolas).map((c) => `${c[0].toUpperCase()}: ${c}`).join(' · ')}
      </p>
    </div>
  )
}

export function Ruleta({ sectores, giro = 0 }: De<'ruleta'> & { giro?: number }) {
  const partes = sectores.flatMap((s) => Array<(typeof sectores)[number]>(s.n).fill(s))
  const paso = 360 / partes.length
  return (
    <svg viewBox="0 0 220 226" className="mx-auto max-h-64 w-full">
      <g style={{ transform: `rotate(${giro}deg)`, transformOrigin: '110px 116px', transition: 'transform 1.6s cubic-bezier(.15,.7,.2,1)' }}>
        {partes.map((s, i) => {
          const [x, y] = punto(110, 116, 66, 90 - paso * (i + 0.5))
          return (
            <g key={i}>
              {partes.length === 1
                ? <circle cx="110" cy="116" r="98" fill={tonoDe(s.color)} />
                : <path d={sector(110, 116, 98, 90 - paso * (i + 1), 90 - paso * i)} fill={tonoDe(s.color)} stroke="var(--card)" strokeWidth="2" />}
              <text x={x} y={y + 4} textAnchor="middle" fontSize={partes.length > 10 ? 10 : 12} fontWeight="600" fill={textoSobre(s.color)}>{s.texto}</text>
            </g>
          )
        })}
      </g>
      <circle cx="110" cy="116" r="9" fill="var(--card)" stroke="currentColor" strokeWidth="2" />
      <path d="M110 30l-9-22h18z" fill="currentColor" stroke="var(--card)" strokeWidth="1.5" />
    </svg>
  )
}
