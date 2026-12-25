import { useId } from 'react'

import { cn } from '@/lib/utils'

type Funcion = (x: number) => number
/** Un cuadro del plano mide 100 unidades del dibujo. */
const curva = (f: Funcion, desde: number, hasta: number) =>
  `M${Array.from({ length: Math.round((hasta - desde) * 10) + 1 }, (_, i) => { const x = desde + i / 10; return `${Math.round(x * 100)} ${Math.round(-f(x) * 100)}` }).join('L')}`

const FUNCIONES = [
  { tono: '--g-linea1', fondo: '--g-petro', hilo: '--g-turq', f: (x: number) => 7 - Math.abs(x - 4), desde: -2, hasta: 13, motivo: ['', '45', '36', '27', '1458', '1458', '27', '36', '45', ''] },
  { tono: '--g-linea2', fondo: '--g-naranja', hilo: '--g-ocre', f: (x: number) => x / 2 - 1, desde: 0, hasta: 32, motivo: ['', '', '', '45', '3456', '234567', '12345678', '0123456789', '', ''] },
  { tono: '--g-linea3', fondo: '--g-carmin', hilo: '--g-rosa', f: (x: number) => -x * x + 4 * x, desde: -0.4, hasta: 4.4, motivo: ['0156', '0459', '3489', '2378', '1267', '1267', '2378', '3489', '0459', '0156'] },
  { tono: '--maiz', fondo: '--g-tierra', hilo: '--g-verde', f: Math.sin, desde: -2, hasta: 32, motivo: ['', '27', '123678', '27', '', '', '27', '123678', '27', ''] },
].map(({ f, desde, hasta, motivo, ...tonos }) => {
  const trazo = curva(f, desde, hasta)
  return { ...tonos, trazo, relleno: `${trazo}V200H${desde * 100}z`, motivo: motivo.flatMap((fila, y) => [...fila].map((x) => `M${+x * 10} ${y * 10}h10v10h-10z`)).join('') }
})
const NIEVE = 'M400-700L550-550 500-500 450-560 400-500 350-560 300-500 250-550z'
const hasta = (n: number, desde = 1) => Array.from({ length: n }, (_, i) => i + desde)
const CUADRICULA = hasta(33, -2).map((x) => `M${x * 100}-2000V200`).join('') + hasta(23, -2).map((y) => `M-200 ${-y * 100}H3000`).join('')
const EJES = `M0-2000V200M-200 0H3000${hasta(29).map((x) => `M${x * 100}-9V9`).join('')}${hasta(19).map((y) => `M-9 ${-y * 100}H9`).join('')}`

const GRANDE = { vista: '-120 -2000 3120 2160', unidad: 'min(10cqh,10.2cqw)', ancho: 31.2, alto: 21.6, trazo: 9, eje: 4.5, guia: 3.5, fino: 1.6, numeros: 25, cada: 1, torta: [755, -715, 88], base: 1.1, margen: 0.7, letra: 30 }
const CHICO = { vista: '-90 -2000 3090 2115', unidad: 'min(10.6cqh,8cqw)', ancho: 30.9, alto: 21.15, trazo: 13, eje: 7, guia: 6, fino: 3, numeros: 44, cada: 2, torta: [920, -640, 112], base: 0.65, margen: 0.4, letra: 52.8 }
type Medidas = typeof GRANDE

/** Cuadrícula, ejes, números y la guía del máximo. Se repite recortada para que contraste sobre cada fondo. */
function Rejilla({ m, tono, tenue }: { m: Medidas; tono: string; tenue: number }) {
  return (
    <g stroke={tono} fill={tono}>
      <path d={CUADRICULA} strokeOpacity={tenue} strokeWidth={m.fino} />
      <path d={EJES} strokeWidth={m.eje} />
      <path d="M0-700H400V0" fill="none" strokeWidth={m.guia} strokeDasharray="12 10" />
      <g stroke="none" fontSize={m.numeros} fontWeight="700">
        {hasta(28).filter((x) => x % m.cada === 0).map((x) => <text key={x} x={x * 100} y={m.numeros * 1.35} textAnchor="middle">{x}</text>)}
        {hasta(18).filter((y) => y % m.cada === 0).map((y) => <text key={y} x={-m.numeros * 0.65} y={-y * 100 + m.numeros * 0.35} textAnchor="end">{y}</text>)}
        <text x={-m.numeros * 0.65} y={m.numeros * 1.35} textAnchor="end">0</text>
      </g>
    </g>
  )
}

function Etiqueta({ x, y, ancho, letra, children }: { x: number; y: number; ancho: number; letra: number; children: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-ancho / 2} y={-letra * 0.85} width={ancho} height={letra * 1.7} fill="#10262b" stroke="#fff" strokeOpacity="0.3" strokeWidth={letra * 0.06} />
      <text y={letra * 0.35} textAnchor="middle" fill="#fff" fontSize={letra} fontWeight="700">{children}</text>
    </g>
  )
}

function Dibujo({ m, className }: { m: Medidas; className: string }) {
  const id = useId()
  const [tx, ty, radio] = m.torta
  const en = (cuadros: number) => `calc(${cuadros} * ${m.unidad})`
  const punta = { position: 'absolute', width: m.unidad, height: m.unidad, overflow: 'visible' } as const
  return (
    <div className={cn('plano absolute inset-0 overflow-hidden bg-(--g-cielo) [container-type:size]', className)} aria-hidden>
      <svg viewBox={m.vista} className="absolute bottom-0 left-0 max-w-none" style={{ width: en(m.ancho), height: en(m.alto) }}>
        <defs>
          {FUNCIONES.map((f) => (
            <pattern key={f.fondo} id={id + f.fondo} width="100" height="100" patternUnits="userSpaceOnUse">
              <rect width="100" height="100" fill={`var(${f.fondo})`} />
              <path d={f.motivo} fill={`var(${f.hilo})`} opacity="0.5" shapeRendering="crispEdges" />
            </pattern>
          ))}
          <clipPath id={`${id}nieve`}><path d={NIEVE} /></clipPath>
          <clipPath id={`${id}telas`}>{FUNCIONES.map((f) => <path key={f.fondo} d={f.relleno} />)}</clipPath>
        </defs>
        <Rejilla m={m} tono="var(--g-tinta)" tenue={0.16} />
        <g transform={`translate(${tx} ${ty})`}>
          <circle r={radio} fill="var(--g-cielo)" />
          <path d={`M0 0V${-radio}A${radio} ${radio} 0 1 1 ${-radio} 0z`} fill="var(--maiz)" />
          <path d={`M0 ${-radio}V${radio}M${-radio} 0H${radio}`} stroke="#10262b" strokeWidth={m.eje} />
          <circle r={radio} fill="none" stroke="var(--g-tinta)" strokeWidth={m.eje} />
          <text y={radio + m.numeros * 1.35} textAnchor="middle" fill="var(--g-tinta)" fontSize={m.numeros * 1.25} fontWeight="800">3/4</text>
        </g>
        {FUNCIONES.map((f, i) => (
          <g key={f.fondo}>
            <g className="relleno">
              <path d={f.relleno} fill={`url(#${id + f.fondo})`} />
              {i === 0 && <path d={NIEVE} fill="var(--g-nieve)" />}
            </g>
            <path d={f.trazo} className="curva" pathLength="1" fill="none" stroke={`var(${f.tono})`} strokeWidth={m.trazo} strokeLinejoin="round" />
          </g>
        ))}
        <g clipPath={`url(#${id}telas)`}><Rejilla m={m} tono="#fff" tenue={0.22} /></g>
        <g clipPath={`url(#${id}nieve)`}><path d={NIEVE} fill="var(--g-nieve)" /><Rejilla m={m} tono="#10262b" tenue={0.16} /></g>
        <path d="M245-545L400-700 555-545" className="relleno" fill="none" stroke="var(--g-linea1)" strokeWidth={m.trazo} />
        {m === GRANDE ? (
          <>
            <Etiqueta x={200} y={-205} ancho={178.5} letra={25}>y = −x² + 4x</Etiqueta>
            <Etiqueta x={735} y={-490} ancho={217.5} letra={25}>y = 7 − |x − 4|</Etiqueta>
            <Etiqueta x={735} y={-165} ancho={152.5} letra={25}>y = ½x − 1</Etiqueta>
            <Etiqueta x={160} y={105} ancho={139.5} letra={25}>y = sen x</Etiqueta>
            <Etiqueta x={520.75} y={-755} ancho={191.5} letra={25}>máximo (4, 7)</Etiqueta>
          </>
        ) : (
          <>
            <Etiqueta x={200} y={-205} ancho={285.6} letra={40}>y = −x² + 4x</Etiqueta>
            <Etiqueta x={612.5} y={-748.4} ancho={337} letra={44}>máximo (4, 7)</Etiqueta>
          </>
        )}
        <circle cx="400" cy="-700" r={m.trazo * 1.5} fill="#fff" stroke="#10262b" strokeWidth={m.trazo * 0.6} />
      </svg>
      <svg viewBox="-50 -50 100 100" style={{ ...punta, right: 0, bottom: en(m.base) }} fill="#fff">
        <path d="M48 0L16-15V15z" /><text x="32" y={-m.letra * 0.8} textAnchor="middle" fontSize={m.letra} fontWeight="800" fontStyle="italic">x</text>
      </svg>
      <svg viewBox="-50 -50 100 100" style={{ ...punta, top: 0, left: en(m.margen) }} fill="var(--g-tinta)">
        <path d="M0-48L-15-16H15z" /><text x="32" y="-24" textAnchor="middle" fontSize={m.letra} fontWeight="800" fontStyle="italic">y</text>
      </svg>
    </div>
  )
}

/** Plano cartesiano con cuatro funciones rellenas de tejido. Llena el contenedor, que debe ser `relative`. */
export function Plano() {
  return <><Dibujo m={CHICO} className="lg:hidden" /><Dibujo m={GRANDE} className="max-lg:hidden" /></>
}
