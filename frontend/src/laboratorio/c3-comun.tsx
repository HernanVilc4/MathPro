import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { Input } from '@/components/ui/input'

export type Punto = [number, number]

/** Lee «0.6», «0,6» o «3/5»; vacío o inválido es NaN. */
export function leer(texto: string) {
  const [a, b = '1', ...resto] = texto.trim().replace(/,/g, '.').split('/')
  return a.trim() && b.trim() && !resto.length ? Number(a) / Number(b) : NaN
}
export const cerca = (texto: string, esperado: number, tolerancia = 0.001) => Math.abs(leer(texto) - esperado) <= tolerancia

export function Campo({ etiqueta, valor, alCambiar }: { etiqueta: string; valor: string; alCambiar: (v: string) => void }) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-[1.05rem] leading-6 font-bold">{etiqueta}</label>
      <Input id={id} value={valor} onChange={(e) => alCambiar(e.target.value)} inputMode="text" autoComplete="off" maxLength={12} className="max-w-44" />
    </div>
  )
}

const FLECHAS: Record<string, Punto> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }
const limitar = (v: number, max: number) => Math.min(max, Math.max(0, v))

/** Cuadrícula con puntos que se arrastran o se mueven con las flechas. Con `soloY` cada punto conserva su x. */
export function Lienzo({ ancho, alto, kx = 30, ky = 30, rejillaY = 1, paso = 1, puntos, nombres, soloY, descripcion, alMover, children }: {
  ancho: number
  alto: number
  kx?: number
  ky?: number
  rejillaY?: number
  paso?: number
  puntos: Punto[]
  nombres: string[]
  soloY?: boolean
  descripcion: string
  alMover: (i: number, p: Punto) => void
  children: (px: (x: number) => number, py: (y: number) => number) => ReactNode
}) {
  const svg = useRef<SVGSVGElement>(null)
  const px = (x: number) => 34 + x * kx
  const py = (y: number) => 16 + (alto - y) * ky
  const mover = (i: number, x: number, y: number) => {
    const ajustar = (v: number, max: number) => limitar(Math.round(v / paso) * paso, max)
    const nuevo: Punto = [soloY ? puntos[i][0] : ajustar(x, ancho), ajustar(y, alto)]
    if (nuevo[0] !== puntos[i][0] || nuevo[1] !== puntos[i][1]) alMover(i, nuevo)
  }
  const arrastrar = (i: number) => (e: PointerEvent<SVGGElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
    mover(i, (p.x - 34) / kx, alto - (p.y - 16) / ky)
  }
  const teclear = (i: number) => (e: KeyboardEvent) => {
    const f = FLECHAS[e.key]
    if (!f) return
    e.preventDefault()
    mover(i, puntos[i][0] + f[0] * paso, puntos[i][1] + f[1] * paso)
  }
  const lineas = (max: number, salto: number) => Array.from({ length: Math.floor(max / salto) + 1 }, (_, i) => i * salto)
  return (
    <svg ref={svg} viewBox={`0 0 ${ancho * kx + 56} ${alto * ky + 42}`} role="group" aria-label={descripcion} className="w-full select-none" fill="currentColor" fontSize="11">
      {lineas(ancho, 1).map((x) => <line key={`x${x}`} x1={px(x)} x2={px(x)} y1={py(0)} y2={py(alto)} stroke="var(--rejilla)" />)}
      {lineas(alto, rejillaY).map((y) => (
        <g key={`y${y}`}>
          <line x1={px(0)} x2={px(ancho)} y1={py(y)} y2={py(y)} stroke="var(--rejilla)" />
          <text x={px(0) - 7} y={py(y) + 4} textAnchor="end">{y}</text>
        </g>
      ))}
      {!soloY && lineas(ancho, 1).map((x) => <text key={x} x={px(x)} y={py(0) + 16} textAnchor="middle">{x}</text>)}
      <path d={`M${px(0)} ${py(alto)}V${py(0)}H${px(ancho)}`} fill="none" stroke="currentColor" strokeWidth="1.4" />
      {children(px, py)}
      {puntos.map(([x, y], i) => (
        <g
          key={i} tabIndex={0} className="group cursor-grab active:cursor-grabbing" style={{ touchAction: 'none' }}
          {...(soloY
            ? { role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': alto, 'aria-valuenow': y, 'aria-orientation': 'vertical' as const, 'aria-label': nombres[i] }
            : { role: 'button', 'aria-roledescription': 'punto movible', 'aria-label': `Vértice ${nombres[i]} en (${x}, ${y}). Muévelo con las flechas.` })}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={arrastrar(i)}
          onKeyDown={teclear(i)}
        >
          <circle cx={px(x)} cy={py(y)} r="24" fill="transparent" />
          <circle cx={px(x)} cy={py(y)} r="13" fill="none" stroke="currentColor" strokeWidth="3" className="opacity-0 group-focus-visible:opacity-100" />
          <circle cx={px(x)} cy={py(y)} r="8" fill="var(--primary)" stroke="var(--card)" strokeWidth="2.5" />
          {!soloY && <text x={px(x)} y={py(y) - 13} textAnchor="middle" fontSize="14" fontWeight="600" stroke="var(--card)" strokeWidth="3.5" paintOrder="stroke">{nombres[i]}</text>}
        </g>
      ))}
    </svg>
  )
}
