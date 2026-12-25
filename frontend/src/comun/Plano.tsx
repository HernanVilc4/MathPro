import { useId, useState, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

/** Cada cuadrado del plano mide 100 unidades. */
const U = 100
type Funcion = { f: (x: number) => number; desde: number; hasta: number }
const NEVADO: Funcion = { f: (x) => 7 - Math.abs(x - 4), desde: -2, hasta: 13 }
const RECTA: Funcion = { f: (x) => x / 2 - 1, desde: 0, hasta: 32 }
const PARABOLA: Funcion = { f: (x) => -x * x + 4 * x, desde: -0.4, hasta: 4.4 }
const SENO: Funcion = { f: Math.sin, desde: -2, hasta: 32 }
/** Tramo de cada función que queda a la vista. */
const VISIBLES: Funcion[] = [{ ...NEVADO, desde: -1, hasta: 8 }, { ...RECTA, desde: 3.4 }, { ...PARABOLA, desde: 0, hasta: 4 }, SENO]

function curva({ f, desde, hasta }: Funcion) {
  const p: string[] = []
  for (let i = Math.round(desde * 10); i <= Math.round(hasta * 10); i++) p.push(`${i * 10} ${Math.round(-f(i / 10) * U)}`)
  return `M${p.join('L')}`
}
const area = (g: Funcion) => `${curva(g)}V200H${g.desde * U}z`
const CURVAS = [NEVADO, RECTA, PARABOLA, SENO].map((g) => ({ linea: curva(g), area: area(g) }))
const NIEVE = 'M400-700L550-550 500-500 450-560 400-500 350-560 300-500 250-550z'

/** Motivo tejido de un cuadrado: 10 por 10 puntadas. */
function motivo(pinta: (x: number, y: number) => boolean) {
  let d = ''
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if (pinta(x, y)) d += `M${x * 10} ${y * 10}h10v10h-10z`
  return d
}
const MOTIVOS = [
  { fondo: 'petro', hilo: 'turq', d: motivo((x, y) => { const r = Math.abs(x - 4.5) + Math.abs(y - 4.5); return r === 4 || r === 1 }) },
  { fondo: 'naranja', hilo: 'ocre', d: motivo((x, y) => y > 2 && y < 8 && Math.abs(x - 4.5) < y - 2) },
  { fondo: 'carmin', hilo: 'rosa', d: motivo((x, y) => (x + 9 - Math.floor(Math.abs(y - 4.5))) % 5 < 2) },
  { fondo: 'tierra', hilo: 'verde', d: motivo((x, y) => Math.abs((x % 5) - 2) + Math.abs((y % 5) - 2) < 2) },
]

const lista = (n: number, desde = 0) => Array.from({ length: n }, (_, i) => i + desde)
const redondo = (n: number) => Math.round(n * 10) / 10 || 0
const numero = (n: number) => String(redondo(n)).replace('-', '−')

/** Etiqueta con fondo sólido: se lee encima de cualquier color. */
function Etiqueta({ x, y, texto, t }: { x: number; y: number; texto: string; t: number }) {
  const ancho = texto.length * t * 0.52 + t * 0.9
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-ancho / 2} y={-t * 0.85} width={ancho} height={t * 1.7} fill="#10262B" stroke="#fff" strokeOpacity="0.3" strokeWidth={t * 0.06} />
      <text y={t * 0.35} textAnchor="middle" fill="#fff" fontSize={t} fontWeight="700">{texto}</text>
    </g>
  )
}

/**
 * Plano cartesiano de las pantallas de acceso. Las cuatro gráficas son exactas:
 * y = 7 − |x − 4|, y = ½x − 1, y = −x² + 4x, y = sen x.
 * Al pasar el puntero (o el dedo), el punto recorre la función más cercana y muestra sus coordenadas.
 * Con `completo`, la fracción pasa de 3/4 a 4/4. Es decorativo.
 */
export function Plano({ completo = false, compacto = false, className }: { completo?: boolean; compacto?: boolean; className?: string }) {
  const id = useId().replace(/\W/g, '')
  const [punto, setPunto] = useState({ x: 4, y: 7 })
  const izq = compacto ? 90 : 120
  const abajo = compacto ? 115 : 160
  const t = compacto ? 44 : 25
  const caja = { x: -izq, y: -2000, ancho: izq + 3000, alto: 2000 + abajo }
  const celda = compacto ? 'min(10.6cqh, 8cqw)' : 'min(10cqh, 10.2cqw)'
  const sol = compacto ? { x: 920, y: -640, r: 112 } : { x: 755, y: -715, r: 88 }

  const mover = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width * caja.ancho + caja.x) / U
    const py = -((e.clientY - r.top) / r.height * caja.alto + caja.y) / U
    const entero = Math.round(px)
    const x = Math.abs(px - entero) < 0.13 ? entero : redondo(px)
    const cerca = VISIBLES.filter((g) => x >= g.desde && x <= g.hasta).map((g) => g.f(x)).sort((a, b) => Math.abs(a - py) - Math.abs(b - py))
    if (cerca.length) setPunto({ x, y: cerca[0] })
  }

  const maximo = (punto.x === 4 && punto.y === 7) || (punto.x === 2 && punto.y === 4)
  const texto = `${maximo ? 'máximo ' : ''}(${numero(punto.x)}, ${numero(punto.y)})`
  const ancho = texto.length * t * 0.52 + t * 0.9
  const lado = punto.x > (compacto ? 8 : 6) ? -1 : 1
  /** Se dibuja en tinta sobre el cielo y la nieve, y en blanco sobre las gráficas. */
  const ejes = (color: string, rejilla: number) => (
    <g stroke={color} fill={color}>
      <path d={lista(32, -1).map((i) => `M${i * U}-2000V200`).join('') + lista(22, -1).map((i) => `M-200 ${-i * U}H3000`).join('')} strokeOpacity={rejilla} strokeWidth={compacto ? 3 : 1.6} />
      <path d={`M0-2000V200M-200 0H3000${lista(29, 1).map((i) => `M${i * U}-9V9`).join('')}${lista(19, 1).map((i) => `M-9 ${-i * U}H9`).join('')}`} strokeWidth={compacto ? 7 : 4.5} />
      <path d={`M0 ${-punto.y * U}H${punto.x * U}V0`} fill="none" strokeWidth={compacto ? 6 : 3.5} strokeDasharray="12 10" />
      <g stroke="none" fontSize={t} fontWeight="700">
        {lista(28, 1).filter((i) => !compacto || i % 2 === 0).map((i) => <text key={`x${i}`} x={i * U} y={t * 1.35} textAnchor="middle">{i}</text>)}
        {lista(18, 1).filter((i) => !compacto || i % 2 === 0).map((i) => <text key={`y${i}`} x={-t * 0.65} y={-i * U + t * 0.35} textAnchor="end">{i}</text>)}
        <text x={-t * 0.65} y={t * 1.35} textAnchor="end">0</text>
      </g>
    </g>
  )

  return (
    <div className={cn('plano relative h-full w-full overflow-hidden', className)} style={{ containerType: 'size', background: 'var(--g-cielo)' }} aria-hidden>
      <svg
        viewBox={`${caja.x} ${caja.y} ${caja.ancho} ${caja.alto}`} onPointerMove={mover} onPointerDown={mover}
        style={{ position: 'absolute', left: 0, bottom: 0, maxWidth: 'none', width: `calc(${celda} * ${caja.ancho / U})`, height: `calc(${celda} * ${caja.alto / U})`, fontFamily: 'inherit', touchAction: 'pan-y' }}
      >
        <defs>
          {MOTIVOS.map((m, i) => (
            <pattern key={m.fondo} id={`${id}m${i}`} width={U} height={U} patternUnits="userSpaceOnUse">
              <rect width={U} height={U} fill={`var(--g-${m.fondo})`} /><path d={m.d} fill={`var(--g-${m.hilo})`} opacity="0.5" shapeRendering="crispEdges" />
            </pattern>
          ))}
          <clipPath id={`${id}n`}><path d={NIEVE} /></clipPath>
          <clipPath id={`${id}c`}>{CURVAS.map((c) => <path key={c.area} d={c.area} />)}</clipPath>
        </defs>
        {ejes('var(--g-tinta)', 0.16)}
        <g transform={`translate(${sol.x} ${sol.y})`}>
          <circle r={sol.r} fill="var(--g-cielo)" />
          <path d={`M0 0V${-sol.r}A${sol.r} ${sol.r} 0 1 1 ${-sol.r} 0z`} fill="var(--maiz)" />
          <path d={`M0 0H${-sol.r}A${sol.r} ${sol.r} 0 0 1 0 ${-sol.r}z`} fill="var(--maiz)" style={{ transform: `scale(${completo ? 1 : 0})`, transition: 'transform .5s ease-out' }} />
          <path d={`M0 ${-sol.r}V${sol.r}M${-sol.r} 0H${sol.r}`} stroke="#10262B" strokeWidth={compacto ? 6 : 4} />
          <circle r={sol.r} fill="none" stroke="var(--g-tinta)" strokeWidth={compacto ? 7 : 4.5} />
          <text y={sol.r + t * 1.35} textAnchor="middle" fill="var(--g-tinta)" fontSize={t * 1.25} fontWeight="800">{completo ? '4/4 = 1' : '3/4'}</text>
        </g>
        {CURVAS.map((c, i) => (
          <g key={c.linea}>
            <g className="relleno"><path d={c.area} fill={`url(#${id}m${i})`} />{i === 0 && <path d={NIEVE} fill="var(--g-nieve)" />}</g>
            <path className="curva" pathLength={1} d={c.linea} fill="none" stroke={i === 3 ? 'var(--maiz)' : `var(--g-linea${i + 1})`} strokeWidth={compacto ? 13 : 9} strokeLinejoin="round" />
          </g>
        ))}
        <g clipPath={`url(#${id}c)`}>{ejes('#fff', 0.22)}</g>
        <g clipPath={`url(#${id}n)`}><path d={NIEVE} fill="var(--g-nieve)" />{ejes('#10262B', 0.16)}</g>
        <path d="M245-545L400-700 555-545" fill="none" stroke="var(--g-linea1)" strokeWidth={compacto ? 13 : 9} className="relleno" />
        <Etiqueta x={200} y={-205} texto="y = −x² + 4x" t={compacto ? 40 : t} />
        {!compacto && <><Etiqueta x={735} y={-490} texto="y = 7 − |x − 4|" t={t} /><Etiqueta x={735} y={-165} texto="y = ½x − 1" t={t} /><Etiqueta x={160} y={-t * 1.6 + 145} texto="y = sen x" t={t} /></>}
        <g transform={`translate(${redondo(punto.x * U)} ${redondo(-punto.y * U)})`}>
          <circle r={compacto ? 20 : 13} fill="#fff" stroke="#10262B" strokeWidth={compacto ? 8 : 5} />
          <Etiqueta x={lado * (ancho / 2 + t)} y={-t * (compacto ? 1.1 : 2.2)} texto={texto} t={t} />
        </g>
      </svg>
      <Flecha eje="x" celda={celda} izq={izq} abajo={abajo} t={t} />
      <Flecha eje="y" celda={celda} izq={izq} abajo={abajo} t={t} />
    </div>
  )
}

/** Punta de cada eje, siempre al borde del plano sea cual sea el tamaño de la pantalla. */
function Flecha({ eje, celda, izq, abajo, t }: { eje: 'x' | 'y'; celda: string; izq: number; abajo: number; t: number }) {
  const x = eje === 'x'
  return (
    <svg viewBox="-50 -50 100 100" style={{
      position: 'absolute', width: `calc(${celda})`, height: `calc(${celda})`, pointerEvents: 'none', overflow: 'visible', fontFamily: 'inherit',
      ...(x ? { right: 0, bottom: `calc(${celda} * ${abajo / U - 0.5})` } : { top: 0, left: `calc(${celda} * ${izq / U - 0.5})` }),
    }}>
      <path d={x ? 'M48 0L16-15V15z' : 'M0-48L-15-16H15z'} fill={x ? '#fff' : 'var(--g-tinta)'} />
      <text x={32} y={x ? -t * 0.95 : -24} textAnchor="middle" fill={x ? '#fff' : 'var(--g-tinta)'} fontSize={t * 1.2} fontWeight="800" fontStyle="italic">{eje}</text>
    </svg>
  )
}
