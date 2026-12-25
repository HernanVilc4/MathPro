import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { leer } from './c1-campo'
import { Opciones } from './controles'

export type Punto = [number, number]

export const cerca = (texto: string, esperado: number, tolerancia = 0.001) => Math.abs(leer(texto) - esperado) <= tolerancia

const FLECHAS: Record<string, Punto> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }
const DIRECCIONES = [['Izquierda', 'ArrowLeft'], ['Derecha', 'ArrowRight'], ['Arriba', 'ArrowUp'], ['Abajo', 'ArrowDown']] as const
const limitar = (v: number, max: number) => Math.min(max, Math.max(0, v))

/** Mueve el vértice elegido sin arrastrar: la otra forma es tocar la cuadrícula. */
export function MoverVertice({ puntos, nombres, elegido, ancho, alto, paso = 1, alElegir, alMover }: {
  puntos: Punto[]
  nombres: string[]
  elegido: number
  ancho: number
  alto: number
  paso?: number
  alElegir: (i: number) => void
  alMover: (i: number, p: Punto) => void
}) {
  const [x, y] = puntos[elegido]
  return (
    <>
      <Opciones etiqueta="Vértice que mueves" valor={elegido} opciones={puntos.map((_, i) => ({ valor: i, texto: <span className="min-w-5">{nombres[i]}</span> }))} alCambiar={alElegir} />
      <div role="group" aria-label={`Mover el vértice ${nombres[elegido]}`} className="flex flex-wrap gap-2">
        {DIRECCIONES.map(([texto, tecla]) => (
          <Button
            key={tecla} variant="outline" className="border-2 border-foreground px-3 text-base font-bold"
            onClick={() => alMover(elegido, [limitar(x + FLECHAS[tecla][0] * paso, ancho), limitar(y + FLECHAS[tecla][1] * paso, alto)])}
          >
            {texto}
          </Button>
        ))}
      </div>
    </>
  )
}

/** Cuadrícula con puntos que se arrastran o se mueven con las flechas. Con `soloY` cada punto conserva su x. Con `alElegir`, tocar la cuadrícula lleva ahí el punto `elegido`. */
export function Lienzo({ ancho, alto, kx = 30, ky = 30, rejillaY = 1, paso = 1, puntos, nombres, soloY, elegido, descripcion, alElegir, alMover, children }: {
  ancho: number
  alto: number
  kx?: number
  ky?: number
  rejillaY?: number
  paso?: number
  puntos: Punto[]
  nombres: string[]
  soloY?: boolean
  elegido?: number
  descripcion: string
  alElegir?: (i: number) => void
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
  const llevar = (i: number, e: { clientX: number; clientY: number }) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
    mover(i, (p.x - 34) / kx, alto - (p.y - 16) / ky)
  }
  const arrastrar = (i: number) => (e: PointerEvent<SVGGElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) llevar(i, e)
  }
  const teclear = (i: number) => (e: KeyboardEvent) => {
    const f = FLECHAS[e.key]
    if (!f) return
    e.preventDefault()
    mover(i, puntos[i][0] + f[0] * paso, puntos[i][1] + f[1] * paso)
  }
  const lineas = (max: number, salto: number) => Array.from({ length: Math.floor(max / salto) + 1 }, (_, i) => i * salto)
  return (
    <svg ref={svg} viewBox={`0 0 ${ancho * kx + 56} ${alto * ky + 42}`} role="group" aria-label={descripcion} className="w-full select-none [&_line]:pointer-events-none" fill="currentColor" fontSize="13">
      {!soloY && (
        <rect
          x={px(0)} y={py(alto)} width={ancho * kx} height={alto * ky} fill="var(--card)" className={alElegir && 'cursor-pointer'}
          onClick={alElegir && ((e) => llevar(elegido ?? 0, e))}
        />
      )}
      {lineas(ancho, 1).map((x) => <line key={`x${x}`} x1={px(x)} x2={px(x)} y1={py(0)} y2={py(alto)} stroke="var(--rejilla)" />)}
      {lineas(alto, rejillaY).map((y) => (
        <g key={`y${y}`}>
          <line x1={px(0)} x2={px(ancho)} y1={py(y)} y2={py(y)} stroke="var(--rejilla)" />
          <text x={px(0) - 7} y={py(y) + 4} textAnchor="end">{y}</text>
        </g>
      ))}
      {!soloY && lineas(ancho, 1).map((x) => <text key={x} x={px(x)} y={py(0) + 16} textAnchor="middle">{x}</text>)}
      <path d={`M${px(0)} ${py(alto)}V${py(0)}H${px(ancho)}`} fill="none" stroke="currentColor" strokeWidth="1.4" />
      <g className="pointer-events-none">{children(px, py)}</g>
      {puntos.map(([x, y], i) => (
        <g
          key={i} tabIndex={0} className="group cursor-grab active:cursor-grabbing" style={{ touchAction: 'none' }}
          {...(soloY
            ? { role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': alto, 'aria-valuenow': y, 'aria-orientation': 'vertical' as const, 'aria-label': nombres[i] }
            : { role: 'button', 'aria-roledescription': 'punto movible', 'aria-label': `Vértice ${nombres[i]} en (${x}, ${y}). Muévelo con las flechas.` })}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={arrastrar(i)}
          onKeyDown={teclear(i)}
          onFocus={alElegir && (() => i !== elegido && alElegir(i))}
        >
          <circle cx={px(x)} cy={py(y)} r="27" fill="transparent" />
          <circle cx={px(x)} cy={py(y)} r={soloY ? 13 : 22} fill="none" stroke={soloY ? 'currentColor' : 'var(--ring)'} strokeWidth="3" className="opacity-0 group-focus-visible:opacity-100" />
          {soloY ? <circle cx={px(x)} cy={py(y)} r="8" fill="var(--primary)" stroke="var(--card)" strokeWidth="2.5" /> : (
            <>
              {i === elegido && <rect x={px(x) - 16.5} y={py(y) - 16.5} width="33" height="33" fill="none" stroke="var(--c3)" strokeWidth="3" />}
              <rect x={px(x) - 12} y={py(y) - 12} width="24" height="24" />
              <text x={px(x)} y={py(y) + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--card)">{nombres[i]}</text>
            </>
          )}
        </g>
      ))}
    </svg>
  )
}
