import { lazy, Suspense, type ReactNode } from 'react'

import { Texto } from '@/comun/Texto'
import { num } from '@/lib/formato'
import type { PropsMundo } from './Mundo'

/** `var(--t)` es el color de la competencia. El trazo usa el color del texto, así funciona en claro y en oscuro. */
export const COL = { t: 'var(--t)', m: '#ffc02e', r: '#e0457f', a: '#3fa9c9', g: 'var(--muted)', n: 'none', k: 'var(--card)' }
export const N = (v: number, d = 2) => num(v, d)
export const SO = (v: number) => `S/ ${v.toFixed(2)}`
export const lista = (n: number) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => i)
export const entre = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export function Lienzo({ children, h = 250 }: { children: ReactNode; h?: number }) {
  return <svg viewBox={`0 0 400 ${h}`} className="block h-auto w-full" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" fill="none">{children}</svg>
}
export function T({ x, y, s = 18, a = 'middle', w = 700, c = 'currentColor', o, borde, children }: { x: number; y: number; s?: number; a?: 'start' | 'middle' | 'end'; w?: number; c?: string; o?: number; borde?: boolean; children: ReactNode }) {
  return <text x={x} y={y} fontSize={s} textAnchor={a} fontWeight={w} fill={c} stroke={borde ? COL.k : 'none'} strokeWidth="6" paintOrder="stroke" opacity={o}>{children}</text>
}
/** Fracción vertical. */
export function Frac({ x, y, a, b, s = 30, c }: { x: number; y: number; a: ReactNode; b: ReactNode; s?: number; c?: string }) {
  return <g><T x={x} y={y - s * 0.28} s={s} c={c}>{a}</T><path d={`M${x - s * 0.62} ${y}h${s * 1.24}`} strokeWidth="3" /><T x={x} y={y + s * 0.95} s={s}>{b}</T></g>
}

export function sector(cx: number, cy: number, r: number, de: number, a: number) {
  if (a - de >= 359.9) return `M${cx} ${cy - r}a${r} ${r} 0 1 1-.01 0z`
  const p = (g: number) => `${(cx + r * Math.sin((g * Math.PI) / 180)).toFixed(2)} ${(cy - r * Math.cos((g * Math.PI) / 180)).toFixed(2)}`
  return `M${cx} ${cy}L${p(de)}A${r} ${r} 0 ${a - de > 180 ? 1 : 0} 1 ${p(a)}z`
}
export function Torta({ cx, cy, r, n, k, c = COL.t }: { cx: number; cy: number; r: number; n: number; k: number; c?: string }) {
  const p = Math.max(1, Math.round(n))
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={COL.g} />
      {k > 0.01 && <path d={sector(cx, cy, r, 0, (360 * entre(k, 0, p)) / p)} fill={c} />}
      {p > 1 && lista(p).map((i) => <path key={i} d={`M${cx} ${cy}l${r * Math.sin((2 * Math.PI * i) / p)} ${-r * Math.cos((2 * Math.PI * i) / p)}`} />)}
      <circle cx={cx} cy={cy} r={r} strokeWidth="3" />
    </g>
  )
}
/** Cuadrícula de `f` por `f` con los primeros `k` cuadritos pintados. */
export function Cien({ x, y, l, k, c = COL.t, f = 10 }: { x: number; y: number; l: number; k: number; c?: string; f?: number }) {
  const u = l / f
  return (
    <g>
      <rect x={x} y={y} width={l} height={l} fill={COL.g} />
      {lista(f).map((i) => { const n = entre(k - i * f, 0, f); return n > 0 && <path key={i} d={`M${x + i * u} ${y + l}v${-Math.ceil(n - 0.01) * u}h${u}v${Math.ceil(n - 0.01) * u}z`} fill={c} stroke="none" /> })}
      <path d={lista(f + 1).map((i) => `M${x + i * u} ${y}v${l}M${x} ${y + i * u}h${l}`).join('')} strokeWidth=".8" strokeOpacity=".55" />
      <rect x={x} y={y} width={l} height={l} strokeWidth="3" />
    </g>
  )
}
/** Barra partida en tramos: [valor, color, etiqueta]. */
export function Barra({ x = 20, y, w = 360, h = 46, total, tramos, s = 16 }: { x?: number; y: number; w?: number; h?: number; total: number; tramos: [number, string, string?][]; s?: number }) {
  const inicios = tramos.map((_, i) => tramos.slice(0, i).reduce((a, q) => a + q[0], 0))
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={COL.g} />
      {tramos.map(([v, c, t], i) => {
        const a = (Math.max(0, v) / total) * w
        const px = x + (inicios[i] / total) * w
        return <g key={i}>{a > 0.5 && <rect x={px} y={y} width={a} height={h} fill={c} />}{t && a > t.length * s * 0.5 && <T x={px + a / 2} y={y + h / 2 + s * 0.35} s={s} c={c === COL.g || c === COL.k ? 'currentColor' : c === COL.t ? 'var(--card)' : '#10262b'}>{t}</T>}</g>
      })}
      <rect x={x} y={y} width={w} height={h} strokeWidth="3" />
    </g>
  )
}
/** `n` fichas en filas de `cols`; `c` decide el color de cada una. */
export function Fichas({ x, y, n, cols, d, c, redonda, texto }: { x: number; y: number; n: number; cols: number; d: number; c: (i: number) => string; redonda?: boolean; texto?: (i: number) => string }) {
  return (
    <g>{lista(n).map((i) => {
      const px = x + (i % cols) * d
      const py = y + Math.floor(i / cols) * d
      const l = d * 0.8
      return <g key={i}>{redonda ? <circle cx={px + l / 2} cy={py + l / 2} r={l / 2} fill={c(i)} /> : <rect x={px} y={py} width={l} height={l} fill={c(i)} />}{texto && <T x={px + l / 2} y={py + l * 0.68} s={l * 0.52} c={c(i) === COL.t ? COL.k : c(i) === COL.k || c(i) === COL.g ? 'currentColor' : '#10262b'}>{texto(i)}</T>}</g>
    })}</g>
  )
}
/** Fila de la recta numérica con marcas y un puntero. */
export function Recta({ y, min, max, paso, v, texto, x = 30, w = 340, d = 2 }: { y: number; min: number; max: number; paso: number; v?: number; texto?: string; x?: number; w?: number; d?: number }) {
  const X = (n: number) => x + ((n - min) / (max - min)) * w
  return (
    <g>
      <path d={`M${x} ${y}h${w}`} strokeWidth="3" />
      {lista(Math.round((max - min) / paso) + 1).map((i) => <g key={i}><path d={`M${X(min + i * paso)} ${y - 7}v14`} /><T x={X(min + i * paso)} y={y + 27} s={15} w={500}>{N(min + i * paso, d)}</T></g>)}
      {v !== undefined && <g><path d={`M${X(v)} ${y - 4}l-10-17h20z`} fill={COL.m} />{texto && <T x={entre(X(v), 60, 340)} y={y - 30}>{texto}</T>}</g>}
    </g>
  )
}

const M = { l: 42, r: 388, t: 12, b: 212 }
/** Plano con funciones y puntos. */
export function Plano({ x1, y1, x0 = 0, y0 = 0, px = 1, py = 1, f = [], p = [], children, ex = 'x', ey = 'y' }: {
  x1: number; y1: number; x0?: number; y0?: number; px?: number; py?: number; ex?: string; ey?: string
  f?: [(x: number) => number, string, boolean?][]; p?: [number, number, string?, string?][]; children?: (X: (n: number) => number, Y: (n: number) => number) => ReactNode
}) {
  const X = (n: number) => M.l + ((n - x0) / (x1 - x0)) * (M.r - M.l)
  const Y = (n: number) => M.b - ((n - y0) / (y1 - y0)) * (M.b - M.t)
  return (
    <Lienzo>
      <path d={lista((x1 - x0) / px + 1).map((i) => `M${X(x0 + i * px)} ${M.t}V${M.b}`).join('') + lista((y1 - y0) / py + 1).map((i) => `M${M.l} ${Y(y0 + i * py)}H${M.r}`).join('')} strokeWidth="1" strokeOpacity=".18" />
      <path d={`M${X(0)} ${M.t}V${M.b}M${M.l} ${Y(0)}H${M.r}`} strokeWidth="3" />
      {lista((x1 - x0) / px + 1).map((i) => <T key={i} x={X(x0 + i * px)} y={M.b + 18} s={13} w={500}>{N(x0 + i * px)}</T>)}
      {lista((y1 - y0) / py + 1).filter((i) => i > 0).map((i) => <T key={i} x={M.l - 7} y={Y(y0 + i * py) + 5} s={13} w={500} a="end">{N(y0 + i * py)}</T>)}
      <T x={M.r} y={M.b + 35} s={14} a="end">{ex}</T>
      <clipPath id="zona"><rect x={M.l} y={M.t} width={M.r - M.l} height={M.b - M.t} /></clipPath>
      <g clipPath="url(#zona)">{f.map(([g, c, h], i) => <path key={i} d={lista(41).map((j) => x0 + ((x1 - x0) * j) / 40).filter((x) => !Number.isNaN(g(x))).map((x, j) => `${j ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(g(x)).toFixed(1)}`).join('')} stroke={c} strokeWidth="5" strokeDasharray={h ? '3 10' : undefined} />)}</g>
      {children?.(X, Y)}
      {p.map(([x, y, t, c], i) => <g key={i}><circle cx={X(x)} cy={Y(y)} r="8" fill={c ?? COL.m} strokeWidth="3" />{t && <T borde x={X(x) > 300 ? X(x) - 14 : X(x) + 14} y={Math.max(26, Y(y) - 10)} s={17} a={X(x) > 300 ? 'end' : 'start'}>{t}</T>}</g>)}
      <T borde x={M.l + 7} y={M.t + 9} s={14} a="start">{ey}</T>
    </Lienzo>
  )
}

/** Balanza con cajas x y pesas de 1. Se inclina según la diferencia real de peso. */
export function Balanza({ izq, der, x, abajo }: { izq: [number, number]; der: [number, number]; x: number; abajo?: ReactNode }) {
  const dif = izq[0] * x + izq[1] - der[0] * x - der[1]
  const g = entre(dif * 1.6, -11, 11) * (Math.PI / 180)
  const plato = ([xs, us]: [number, number], lado: number) => {
    const cx = 200 + lado * 108 * Math.cos(g)
    const cy = 170 - lado * 108 * Math.sin(g)
    const nx = Math.round(xs)
    const nu = Math.round(us)
    const filas = Math.ceil(nu / 8)
    return (
      <g key={lado}>
        <path d={`M${200 + lado * 108 * Math.cos(g)} ${cy - 118}L${cx - 74} ${cy}M${200 + lado * 108 * Math.cos(g)} ${cy - 118}L${cx + 74} ${cy}`} strokeWidth="1.5" strokeOpacity=".5" />
        {lista(nu).map((i) => <rect key={i} x={cx - (Math.min(nu, 8) * 15) / 2 + (i % 8) * 15} y={cy - 15 - Math.floor(i / 8) * 15} width="13" height="13" fill={COL.m} strokeWidth="1.5" />)}
        {lista(nx).map((i) => <g key={i}><rect x={cx - (nx * 28) / 2 + i * 28 + 1} y={cy - 30 - filas * 15} width="26" height="28" fill={COL.t} /><T x={cx - (nx * 28) / 2 + i * 28 + 14} y={cy - 10 - filas * 15} s={18} c="var(--card)">x</T></g>)}
        <path d={`M${cx - 80} ${cy}h160`} strokeWidth="5" />
      </g>
    )
  }
  return (
    <Lienzo>
      <path d={`M${200 - 108 * Math.cos(g)} ${52 + 108 * Math.sin(g)}L${200 + 108 * Math.cos(g)} ${52 - 108 * Math.sin(g)}`} strokeWidth="6" />
      <path d="M200 52V208M160 208h80" strokeWidth="6" /><circle cx="200" cy="52" r="8" fill={COL.m} />
      {plato(izq, -1)}{plato(der, 1)}
      <T x={200} y={240} s={21}>{abajo}</T>
    </Lienzo>
  )
}

/** Renglones que van apareciendo; el último se resalta. */
export function Pizarra({ r, p, s }: { r: string[]; p: number; s?: ReactNode }) {
  const n = Math.round(p)
  return (
    <div className="grid w-full gap-3 p-3 sm:p-5">
      {s}
      <ol className="grid gap-2">
        {r.map((x, i) => (
          <li key={i} className={`px-4 py-2.5 text-xl transition-all duration-500 sm:text-2xl ${i > n ? 'translate-y-2 opacity-0' : i === n ? 'bg-maiz text-[#10262b]' : 'bg-muted'}`} aria-hidden={i > n}><Texto linea>{x}</Texto></li>
        ))}
      </ol>
    </div>
  )
}
export function Tabla({ cab, filas }: { cab: ReactNode[]; filas: ReactNode[][] }) {
  return (
    <table className="mx-auto w-[calc(100%-1.5rem)] max-w-md border-2 border-foreground text-center text-lg tabular-nums">
      <thead><tr>{cab.map((c, i) => <th key={i} className="border border-foreground/40 bg-(--t) px-2 py-2 text-card">{c}</th>)}</tr></thead>
      <tbody>{filas.map((f, i) => <tr key={i}>{f.map((c, j) => j ? <td key={j} className="border border-foreground/40 px-2 py-2 font-semibold">{c}</td> : <th key={j} scope="row" className="border border-foreground/40 bg-muted px-2 py-2 font-semibold">{c}</th>)}</tr>)}</tbody>
    </table>
  )
}
/** Celda por descubrir. */
export const Hueco = ({ v, ok }: { v: ReactNode; ok?: boolean }) => <span className={`inline-block min-w-11 px-1.5 font-extrabold text-[#10262b] ${ok ? 'bg-[#9ccb6b]' : 'bg-maiz'}`}>{v}</span>

const PUNTOS: Record<number, [number, number][]> = {
  1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
}
export function Dado({ x, y, l, n, c = COL.k }: { x: number; y: number; l: number; n: number; c?: string }) {
  return <g><rect x={x} y={y} width={l} height={l} fill={c} strokeWidth="2.5" />{PUNTOS[n].map(([a, b]) => <circle key={`${a}${b}`} cx={x + l * (0.24 + a * 0.26)} cy={y + l * (0.24 + b * 0.26)} r={l * 0.08} fill={c === COL.k ? 'currentColor' : '#10262b'} stroke="none" />)}</g>
}
export function Vaso({ x, y, h = 60, lleno = 1, c }: { x: number; y: number; h?: number; lleno?: number; c: string }) {
  const w = h * 0.62
  return <g><path d={`M${x + 3 + (1 - lleno) * -1} ${y + h * (1 - lleno) + 4}h${w - 5}L${x + w * 0.86} ${y + h}H${x + w * 0.14}z`} fill={c} stroke="none" /><path d={`M${x} ${y}l${w * 0.14} ${h}h${w * 0.72}l${w * 0.14}-${h}`} strokeWidth="2.5" /></g>
}
/** Bolas dentro de una bolsa. */
export function Bolsa({ x, y, colores, t }: { x: number; y: number; colores: string[]; t?: string }) {
  return (
    <g>
      <path d={`M${x + 30} ${y}h90l-14 22q44 34 34 92-4 26-32 26H${x + 42}q-28 0-32-26-10-58 34-92z`} fill={COL.g} strokeWidth="3" />
      {colores.map((c, i) => <circle key={i} cx={x + 42 + (i % 4) * 22} cy={y + 124 - Math.floor(i / 4) * 23} r="10" fill={c} />)}
      {t && <T x={x + 75} y={y + 166}>{t}</T>}
    </g>
  )
}

const Mundo = lazy(() => import('./Mundo'))
export function En3D(p: PropsMundo) {
  return <Suspense fallback={<p className="grid h-72 w-full place-items-center text-muted-foreground">Preparando el cuerpo en 3D…</p>}><Mundo {...p} /></Suspense>
}
