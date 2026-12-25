import { Minus, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { num } from '@/lib/formato'
import { Campo, vale } from './c1-campo'
import { Mesa, Opciones, Titular } from './controles'
import { simulador, type PropsVista } from './tipos'

/** [[2, 'x'], [-3, '']] → «2x − 3» */
export function expresion(terminos: [number, string][]) {
  return terminos.filter(([c]) => c).map(([c, letra], i) => {
    const signo = c < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''
    return `${signo}${Math.abs(c) === 1 && letra ? '' : num(Math.abs(c), 2)}${letra}`
  }).join('') || '0'
}

// --- C2.3 Baldosas algebraicas --------------------------------------------------------------------------------------

type Clase = 'x2' | 'x' | 'u'
/** Por clase: [positivas, negativas]. */
interface EstadoBaldosas extends Record<Clase, [number, number]> {
  /** Pares cancelados desde la última ficha agregada o quitada. */
  canceladas: Record<Clase, number>
  respuesta: string
}
const CLASES: { clase: Clase; letra: string; nombre: string }[] = [
  { clase: 'x2', letra: 'x²', nombre: 'x²' }, { clase: 'x', letra: 'x', nombre: 'x' }, { clase: 'u', letra: '', nombre: '1' },
]
/** Alto de su fila en el dibujo y medidas de la ficha. */
const FICHA: Record<Clase, [number, number, number]> = { x2: [0, 34, 34], x: [40, 34, 17], u: [63, 17, 17] }
const SIN_CANCELAR = { x2: 0, x: 0, u: 0 }
const MAXIMO = 8

/** Lee una expresión ya reducida, en cualquier orden: «x^2+2x-2» → «1,2,-2». Nulo si repite términos semejantes. */
function leerReducida(texto: string) {
  const limpio = texto.toLowerCase().replace(/[\s*]/g, '').replace(/−/g, '-').replace(/x(\^?2|²)/g, 'x²')
  const suma = new Map<string, number>()
  for (const t of limpio.match(/[+-]?[^+-]*/g)!.filter(Boolean)) {
    const partes = /^([+-]?)(\d*)(x²|x|)$/.exec(t)
    if (!partes || !(partes[2] || partes[3]) || suma.has(partes[3])) return null
    suma.set(partes[3], Number(`${partes[1]}${partes[2] || 1}`))
  }
  return CLASES.map((c) => suma.get(c.letra) ?? 0).join()
}

const fichas = (e: EstadoBaldosas) => CLASES.map((c) => e[c.clase].join()).join(' ')

function VistaBaldosas({ estado: e, cambiar }: PropsVista<EstadoBaldosas>) {
  const completa = expresion(CLASES.flatMap(({ clase, letra }) => [[e[clase][0], letra], [-e[clase][1], letra]] as [number, string][]))
  const hayPares = CLASES.some(({ clase }) => e[clase][0] && e[clase][1])
  const mover = (clase: Clase, signo: 0 | 1, d: number) => cambiar((s) => {
    const n: [number, number] = [...s[clase]]
    n[signo] = Math.min(MAXIMO, Math.max(0, n[signo] + d))
    return { [clase]: n, canceladas: SIN_CANCELAR }
  })
  const cancelar = (clase: Clase) => cambiar((s) => ({
    [clase]: [s[clase][0] - 1, s[clase][1] - 1], canceladas: { ...s.canceladas, [clase]: s.canceladas[clase] + 1 },
  }))
  return (
    <Mesa dibujo={
      <svg
        role="img" viewBox="0 0 360 200" className="w-full" fill="currentColor" fontWeight="700" textAnchor="middle"
        aria-label={([0, 1] as const).flatMap((signo) => CLASES.map((c) => `${e[c.clase][signo]} fichas ${signo ? 'negativas' : 'positivas'} de ${c.nombre}`)).join(', ')}
      >
        <path d="M10 100h340" stroke="currentColor" strokeWidth="1.5" />
        {([0, 1] as const).map((signo) => (
          <g key={signo} transform={`translate(0 ${signo ? 112 : 8})`}>
            <text x="24" y="48" fontSize="26">{signo ? '−' : '+'}</text>
            {CLASES.map(({ clase, nombre }) => {
              const [y, w, h] = FICHA[clase]
              return Array.from({ length: e[clase][signo] }, (_, i) => (
                <g key={`${clase}${i}`} transform={`translate(${48 + i * (w + 4)} ${y})`}>
                  {signo
                    ? <rect x="0.75" y="0.75" width={w - 1.5} height={h - 1.5} fill="var(--card)" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
                    : <rect width={w} height={h} fill="var(--primary)" />}
                  <text x={w / 2} y={h / 2 + 4} fontSize={h > 17 ? 14 : signo && w === 17 ? 9.5 : 11.5} fill={signo ? undefined : 'var(--portada)'}>{signo ? '−' : ''}{nombre}</text>
                </g>
              ))
            })}
          </g>
        ))}
      </svg>
    } resultado={
      <Titular frase={hayPares ? 'Todavía hay pares opuestos por cancelar.' : 'Expresión reducida: no quedan pares opuestos.'}>{completa}</Titular>
    }>
      <div>
        {CLASES.flatMap(({ clase, nombre }) => ([0, 1] as const).map((signo) => {
          const ficha = `${signo ? '−' : '+'}${nombre}`
          return (
            <div key={ficha} className="flex items-center gap-2 border-t py-2.5">
              <span className="min-w-0 flex-1 font-semibold">Fichas {ficha}</span>
              <Button variant="outline" size="icon" aria-label={`Quitar una ficha ${ficha}`} disabled={!e[clase][signo]} onClick={() => mover(clase, signo, -1)}><Minus /></Button>
              <strong className="min-w-11 text-center text-[1.05rem] tabular-nums">{e[clase][signo]}</strong>
              <Button variant="outline" size="icon" aria-label={`Agregar una ficha ${ficha}`} disabled={e[clase][signo] >= MAXIMO} onClick={() => mover(clase, signo, 1)}><Plus /></Button>
            </div>
          )
        }))}
      </div>
      <div className="flex flex-wrap gap-2">
        {CLASES.map(({ clase, nombre }) => (
          <Button key={clase} variant="outline" className="px-3" disabled={!e[clase][0] || !e[clase][1]} onClick={() => cancelar(clase)}>Cancelar un par de {nombre}</Button>
        ))}
        <Button variant="outline" className="px-3" onClick={() => cambiar({ x2: [0, 0], x: [0, 0], u: [0, 0], canceladas: SIN_CANCELAR })}>Limpiar la mesa</Button>
      </div>
      <Campo etiqueta="Expresión reducida que obtienes" valor={e.respuesta} ejemplo="3x^2 - x + 5" alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

export const baldosas = simulador<EstadoBaldosas>({
  id: 'baldosas', desempeno: 'C2.3', titulo: 'Baldosas algebraicas',
  guia: [
    'El cuadrado grande vale x², la barra vale x y el cuadrado pequeño vale 1.',
    'Una ficha positiva y una negativa de la misma clase suman cero: forman un par que se cancela.',
    'Solo se juntan fichas de la misma forma: x² y x no son semejantes.',
  ],
  inicial: { x2: [0, 0], x: [2, 1], u: [3, 0], canceladas: SIN_CANCELAR, respuesta: '' },
  Vista: VistaBaldosas,
  retos: [
    {
      texto: 'Rosa vende 3 bolsas de habas a x soles cada una y gasta S/ 2 en pasaje. Representa 3x − 2 con las fichas justas.',
      cumple: (e) => fichas(e) === '0,0 3,0 0,2',
      ayuda: 'Necesitas tres fichas +x y dos fichas −1. Quita las demás o limpia la mesa.',
      ejemplo: { x: [3, 0], u: [0, 2] },
    },
    {
      texto: 'Representa 5x + 4 − 3x − 6 con todas sus fichas y redúcela cancelando cada par opuesto.',
      cumple: (e) => fichas(e) === '0,0 2,0 0,2' && e.canceladas.x === 3 && e.canceladas.u === 4,
      ayuda: 'Arma primero la expresión completa: 5 de +x, 3 de −x, 4 de +1 y 6 de −1. Luego cancela hasta que no queden pares.',
      ejemplo: { x: [2, 0], u: [0, 2], canceladas: { x2: 0, x: 3, u: 4 } },
    },
    {
      texto: 'Arma la suma (2x² − 3x + 4) + (−x² + 5x − 6). Sin cancelar ninguna ficha, escribe la expresión reducida.',
      cumple: (e) => fichas(e) === '2,1 5,3 4,6' && leerReducida(e.respuesta) === '1,2,-2',
      ayuda: 'Coloca las fichas de ambos paréntesis en la mesa. Después resta, en cada clase, las negativas de las positivas.',
      ejemplo: { x2: [2, 1], x: [5, 3], u: [4, 6], respuesta: 'x² + 2x − 2' },
    },
  ],
})

// --- C2.4 Balanza de ecuaciones -------------------------------------------------------------------------------------

interface Platillo { x: number; u: number }
type Lado = 'ambos' | 'izq' | 'der'
interface EstadoBalanza { ecuacion: number; izq: Platillo; der: Platillo; lado: Lado; historial: string[]; respuesta: string }

/** `peso`: valor de x que equilibra la ecuación. Solo lo usa la balanza para inclinarse; no se muestra. */
const ECUACIONES: { izq: Platillo; der: Platillo; peso: number }[] = [
  { izq: { x: 2, u: 3 }, der: { x: 0, u: 11 }, peso: 4 },
  { izq: { x: 3, u: 2 }, der: { x: 1, u: 12 }, peso: 5 },
  { izq: { x: 5, u: 1 }, der: { x: 2, u: 10 }, peso: 3 },
  { izq: { x: 4, u: 6 }, der: { x: 2, u: 18 }, peso: 6 },
]
const OPERACIONES: { texto: string; posible: (p: Platillo) => boolean; aplicar: (p: Platillo) => Platillo }[] = [
  { texto: 'Quitar 1', posible: (p) => p.u > 0, aplicar: (p) => ({ ...p, u: p.u - 1 }) },
  { texto: 'Quitar x', posible: (p) => p.x > 0, aplicar: (p) => ({ ...p, x: p.x - 1 }) },
  // Topes para que los bloques quepan en el platillo.
  { texto: 'Agregar 1', posible: (p) => p.u < 12, aplicar: (p) => ({ ...p, u: p.u + 1 }) },
  { texto: 'Agregar x', posible: (p) => p.x < 5, aplicar: (p) => ({ ...p, x: p.x + 1 }) },
  ...[2, 3].map((n) => ({
    texto: `Dividir entre ${n}`,
    posible: (p: Platillo) => p.x + p.u > 0 && p.x % n === 0 && p.u % n === 0,
    aplicar: (p: Platillo) => ({ x: p.x / n, u: p.u / n }),
  })),
]
const EN: Record<Lado, string> = { ambos: 'en ambos lados', izq: 'solo a la izquierda', der: 'solo a la derecha' }

const miembro = (p: Platillo) => expresion([[p.x, 'x'], [p.u, '']])
const diferencia = (e: EstadoBalanza) => {
  const { peso } = ECUACIONES[e.ecuacion]
  return (e.der.x - e.izq.x) * peso + e.der.u - e.izq.u
}
const resuelta = (e: EstadoBalanza) => {
  const [conX, sinX] = e.izq.x ? [e.izq, e.der] : [e.der, e.izq]
  return diferencia(e) === 0 && conX.x === 1 && conX.u === 0 && sinX.x === 0
}

/** Un platillo con sus bloques: las x abajo y las unidades encima, en filas de 9. `y`: cuánto baja. */
function Colgado({ x, u, cx, y }: Platillo & { cx: number; y: number }) {
  return (
    <g style={{ transform: `translateY(${y}px)`, transition: 'transform .5s' }}>
      <path d={`M${cx - 70} 178L${cx} 70l70 108`} fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x={cx - 74} y="176" width="148" height="7" />
      {Array.from({ length: x }, (_, i) => (
        <g key={`x${i}`} transform={`translate(${cx - 68 + i * 27} 149)`}>
          <rect width="25" height="26" fill="var(--primary)" />
          <text x="12.5" y="18" fontSize="16" fill="var(--portada)">x</text>
        </g>
      ))}
      {Array.from({ length: u }, (_, i) => (
        <g key={`u${i}`} transform={`translate(${cx - 68 + (i % 9) * 15} ${161 - (x ? 28 : 0) - Math.floor(i / 9) * 15})`}>
          <rect width="14" height="14" fill="var(--card)" stroke="currentColor" strokeWidth="1.5" />
          <text x="7" y="11" fontSize="11">1</text>
        </g>
      ))}
    </g>
  )
}

function VistaBalanza({ estado: e, cambiar }: PropsVista<EstadoBalanza>) {
  const d = diferencia(e)
  const baja = Math.max(-22, Math.min(22, d * 3.7))
  const elegidos = e.lado === 'ambos' ? (['izq', 'der'] as const) : [e.lado]
  return (
    <Mesa dibujo={
      <svg role="img" aria-label={`Balanza: ${miembro(e.izq)} a la izquierda y ${miembro(e.der)} a la derecha`} viewBox="0 34 360 206" className="w-full" fill="currentColor" fontWeight="700" textAnchor="middle">
        <path d="M92 70h176" stroke="currentColor" strokeWidth="2" style={{ transform: `skewY(${Math.atan(baja / 88)}rad)`, transformOrigin: '180px 70px', transition: 'transform .5s' }} />
        <path d="M175 40h10v186h45v9h-100v-9h45z" />
        <Colgado {...e.izq} cx={92} y={-baja} />
        <Colgado {...e.der} cx={268} y={baja} />
      </svg>
    } resultado={
      <Titular frase={d !== 0 ? `Se inclinó: pesa más la ${d < 0 ? 'izquierda' : 'derecha'}. Haz la misma operación en el otro lado.` : resuelta(e) ? 'En equilibrio y con una sola x: ya conoces su valor.' : 'En equilibrio: la igualdad se mantiene.'}>
        {miembro(e.izq)} {d === 0 ? '=' : d < 0 ? '>' : '<'} {miembro(e.der)}
      </Titular>
    }>
      <Opciones
        etiqueta="Ecuación" valor={e.ecuacion}
        opciones={ECUACIONES.map((q, i) => ({ valor: i, texto: `${miembro(q.izq)} = ${miembro(q.der)}` }))}
        alCambiar={(i) => cambiar({ ecuacion: i, izq: ECUACIONES[i].izq, der: ECUACIONES[i].der, historial: [], respuesta: '' })}
      />
      <Opciones
        etiqueta="Hago la operación en" valor={e.lado} alCambiar={(lado) => cambiar({ lado })}
        opciones={[{ valor: 'ambos', texto: 'Ambos lados' }, { valor: 'izq', texto: 'Izquierda' }, { valor: 'der', texto: 'Derecha' }]}
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Operaciones">
        {OPERACIONES.map((o) => (
          <Button
            key={o.texto} variant="outline" className="px-3" disabled={!elegidos.every((l) => o.posible(e[l]))}
            onClick={() => cambiar((s) => ({
              ...Object.fromEntries(elegidos.map((l) => [l, o.aplicar(s[l])])), historial: [...s.historial, `${o.texto} ${EN[e.lado]}`],
            }))}
          >
            {o.texto}
          </Button>
        ))}
      </div>
      <Campo etiqueta="Valor de x" valor={e.respuesta} ejemplo="7" alCambiar={(respuesta) => cambiar({ respuesta })} />
      {e.historial.length > 0 && (
        <div>
          <p className="font-bold">Pasos realizados</p>
          <ol tabIndex={0} aria-label="Pasos realizados" className="max-h-32 list-decimal overflow-y-auto pl-5">{e.historial.map((h, i) => <li key={i}>{h}</li>)}</ol>
        </div>
      )}
    </Mesa>
  )
}

export const balanza = simulador<EstadoBalanza>({
  id: 'balanza', desempeno: 'C2.4', titulo: 'Balanza de ecuaciones',
  guia: [
    'Cada bloque x pesa lo mismo y cada bloque 1 pesa una unidad.',
    'Quita de ambos lados hasta dejar las x en un solo platillo.',
    'Si la operación se hace en un solo lado, la balanza se inclina y la igualdad se rompe.',
  ],
  inicial: { ecuacion: 0, izq: ECUACIONES[0].izq, der: ECUACIONES[0].der, lado: 'ambos', historial: [], respuesta: '' },
  Vista: VistaBalanza,
  retos: [
    {
      texto: 'Resuelve 2x + 3 = 11: deja una sola x en un platillo y solo unidades en el otro, con la balanza en equilibrio.',
      cumple: (e) => e.ecuacion === 0 && resuelta(e),
      ayuda: 'Quita las unidades que acompañan a las x en ambos lados y luego divide.',
      ejemplo: { izq: { x: 1, u: 0 }, der: { x: 0, u: 4 } },
    },
    {
      texto: 'Tres sacos iguales y 2 kg pesan lo mismo que un saco y 12 kg. Resuelve 3x + 2 = x + 12 en la balanza.',
      cumple: (e) => e.ecuacion === 1 && resuelta(e),
      ayuda: 'Quita primero una x de ambos lados para que las x queden en un solo platillo.',
      ejemplo: { ecuacion: 1, izq: { x: 1, u: 0 }, der: { x: 0, u: 5 } },
    },
    {
      texto: 'Cinco bolsas de quinua y 1 kg pesan lo mismo que dos bolsas y 10 kg. Elige esa ecuación y, sin mover ningún bloque, escribe cuánto pesa cada bolsa.',
      cumple: (e) => e.ecuacion === 2 && e.historial.length === 0 && vale(e.respuesta, 3),
      ayuda: 'Imagina los pasos: quitar dos x, quitar 1 y dividir. Si ya moviste bloques, elige otra ecuación y vuelve a esta.',
      ejemplo: { ecuacion: 2, izq: ECUACIONES[2].izq, der: ECUACIONES[2].der, respuesta: '3' },
    },
  ],
})
