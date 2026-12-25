import { useId, type ReactNode } from 'react'

import { num } from '@/lib/formato'
import { Tabla } from '@/visuales/objetos'
import { Campo, OCULTA, Resultado, vale } from './c1-campo'
import { balanza, baldosas, expresion } from './c2-fichas'
import { Deslizador, Lectura, Mesa, Nota, Opciones, Titular } from './controles'
import { simulador, type PropsVista } from './tipos'

const entre = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

const U = 15
/** Plano cartesiano de −x a x y de −8 a 8, con las gráficas recortadas al cuadro. `children` se dibuja encima, a U por unidad. */
function Cuadro({ x: mx, curvas, descripcion, className, children }: {
  x: number
  curvas: { f: (x: number) => number; color: string; tramos?: boolean }[]
  descripcion: string
  className?: string
  children?: ReactNode
}) {
  const id = useId()
  return (
    <svg role="img" aria-label={descripcion} viewBox={`${-mx * U - 5} ${-8 * U - 2} ${2 * mx * U + 10} ${16 * U + 4}`} className={className} fill="currentColor" fontSize="10">
      <clipPath id={id}><rect x={-mx * U} y={-8 * U} width={2 * mx * U} height={16 * U} /></clipPath>
      <rect x={-mx * U} y={-8 * U} width={2 * mx * U} height={16 * U} fill="var(--card)" />
      <path d={[...entre(-mx, mx).map((x) => `M${x * U} ${-8 * U}v${16 * U}`), ...entre(-8, 8).map((y) => `M${-mx * U} ${y * U}h${2 * mx * U}`)].join('')} stroke="var(--rejilla)" strokeWidth="0.7" />
      <path d={`M${-mx * U} 0h${2 * mx * U}M0 ${-8 * U}v${16 * U}`} stroke="currentColor" strokeWidth="1.6" />
      {entre(-mx + 1, mx - 1).filter((x) => x && x % 2 === 0).map((x) => <text key={x} x={x * U} y="11" textAnchor="middle">{num(x, 0)}</text>)}
      {entre(-7, 7).filter((y) => y && y % 2 === 0).map((y) => <text key={y} x="-4" y={3.5 - y * U} textAnchor="end">{num(y, 0)}</text>)}
      <text x={mx * U - 4} y="-5" fontSize="11" fontStyle="italic" textAnchor="end">x</text>
      <text x="5" y={-8 * U + 10} fontSize="11" fontStyle="italic">y</text>
      <g clipPath={`url(#${id})`} fill="none" strokeWidth="3.5">
        {curvas.map(({ f, color, tramos }, i) => (
          <polyline key={i} points={entre(-mx * 10, mx * 10).map((n) => `${(n / 10) * U},${-f(n / 10) * U}`).join(' ')} stroke={color} strokeDasharray={tramos ? '8 4' : undefined} />
        ))}
      </g>
      {children}
    </svg>
  )
}

// --- C2.1 Sistemas --------------------------------------------------------------------------------------------------

interface Sistemas { m1: number; b1: number; m2: number; b2: number; x: string; y: string; visto: boolean }
const recta = (m: number, b: number) => `y = ${expresion([[m, 'x'], [b, '']])}`

const RECTAS = ['var(--c2)', 'var(--c1)']
const CASOS = { unica: 'Se cruzan una vez', paralelas: 'Nunca se cruzan', coincidentes: 'Son la misma recta' }

function VistaSistemas({ estado: e, cambiar }: PropsVista<Sistemas>) {
  const poner = (c: Partial<Sistemas>) => cambiar({ ...c, visto: false })
  const x = (e.b2 - e.b1) / (e.m1 - e.m2)
  const y = e.m1 * x + e.b1
  const caso = e.m1 !== e.m2 ? 'unica' : e.b1 === e.b2 ? 'coincidentes' : 'paralelas'
  const fuera = Math.abs(x) > 8 || Math.abs(y) > 8
  return (
    <Mesa dibujo={
      <Cuadro
        x={8} className="w-full max-w-[27rem]" descripcion={`Plano cartesiano de −8 a 8 con las rectas ${recta(e.m1, e.b1)} y ${recta(e.m2, e.b2)}`}
        curvas={[{ f: (x) => e.m1 * x + e.b1, color: RECTAS[0] }, { f: (x) => e.m2 * x + e.b2, color: RECTAS[1], tramos: true }]}
      >
        {[[e.m1, e.b1], [e.m2, e.b2]].map(([m, b], i) => {
          // r₁ se rotula donde sale por la derecha y r₂ por la izquierda: así no se tapan aunque coincidan.
          const lado = i ? -1 : 1
          const sale = m === 0 ? lado * 8 : Math.max(-8, Math.min(8, ((m * lado > 0 ? 8 : -8) - b) / m))
          // Va hacia afuera, lejos del eje y; en el borde del cuadro, hacia adentro.
          const x = sale + (Math.abs(sale) > 5.5 ? -lado : lado) * 1.8
          return (
            <text
              key={i} x={x * U} y={Math.max(-106, Math.min(114, -(m * sale + b) * U + (m * lado < 0 ? 10 : -5)))} textAnchor="middle"
              fontSize="13" fontWeight="800" fill={RECTAS[i]} stroke="var(--card)" strokeWidth="3" paintOrder="stroke"
            >{i ? 'r₂' : 'r₁'}</text>
          )
        })}
        {e.visto && caso === 'unica' && !fuera && <circle cx={x * U} cy={-y * U} r="6.5" />}
      </Cuadro>
    } resultado={
      <Titular frase={<>r₁ (continua): {recta(e.m1, e.b1)}<br />r₂ (por tramos): {recta(e.m2, e.b2)}</>}>{CASOS[caso]}</Titular>
    }>
      <Deslizador etiqueta="Pendiente de r₁" valor={e.m1} min={-4} max={4} paso={0.5} alCambiar={(m1) => poner({ m1 })} />
      <Deslizador etiqueta="Corte de r₁ con el eje y" valor={e.b1} min={-8} max={8} alCambiar={(b1) => poner({ b1 })} />
      <Deslizador etiqueta="Pendiente de r₂" valor={e.m2} min={-4} max={4} paso={0.5} alCambiar={(m2) => poner({ m2 })} />
      <Deslizador etiqueta="Corte de r₂ con el eje y" valor={e.b2} min={-8} max={8} alCambiar={(b2) => poner({ b2 })} />
      <Campo etiqueta="x de la solución" valor={e.x} alCambiar={(v) => cambiar({ x: v })} />
      <Campo etiqueta="y de la solución" valor={e.y} alCambiar={(v) => cambiar({ y: v })} />
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        {caso === 'unica'
          ? (
            <>
              <Lectura etiqueta="Una solución">({num(x, 2)}, {num(y, 2)})</Lectura>
              <Nota>
                Se igualan las dos expresiones: {expresion([[e.m1, 'x'], [e.b1, '']])} = {expresion([[e.m2, 'x'], [e.b2, '']])}; entonces {expresion([[e.m1 - e.m2, 'x']])} = {num(e.b2 - e.b1, 2)} y x = {num(x, 2)}.
                {fuera && ' El punto está fuera del cuadro: por eso conviene saber calcularlo.'}
              </Nota>
            </>
          )
          : (
            <>
              <Lectura etiqueta="Número de soluciones">{caso === 'paralelas' ? 'Ninguna' : 'Infinitas'}</Lectura>
              <Nota>{caso === 'paralelas' ? 'Las rectas son paralelas: tienen la misma pendiente y distinto corte, así que nunca se cruzan.' : 'Las dos ecuaciones describen la misma recta: todos sus puntos son solución.'}</Nota>
            </>
          )}
      </Resultado>
    </Mesa>
  )
}

const sistemas = simulador<Sistemas>({
  id: 'sistemas', desempeno: 'C2.1', titulo: 'Intersección de rectas',
  guia: [
    'La pendiente indica cuánto sube la recta por cada unidad que avanza.',
    'El corte con el eje y es el valor de y cuando x = 0.',
    'Si las pendientes son distintas hay una solución; si son iguales, ninguna o infinitas.',
  ],
  inicial: { m1: 1, b1: 0, m2: -1, b2: 6, x: '', y: '', visto: false },
  Vista: VistaSistemas,
  retos: [
    {
      texto: 'Mueve las dos rectas para que se crucen en el punto (2, 3).',
      cumple: (e) => e.m1 !== e.m2 && 2 * e.m1 + e.b1 === 3 && 2 * e.m2 + e.b2 === 3,
      ayuda: 'Deja fijas las pendientes y cambia los cortes hasta que cada recta pase por x = 2, y = 3.',
      ejemplo: { b1: 1, b2: 5 },
    },
    {
      texto: 'Dos buses van siempre a la misma distancia uno del otro. Crea un sistema sin solución.',
      cumple: (e) => e.m1 === e.m2 && e.b1 !== e.b2,
      ayuda: 'Para que las rectas nunca se crucen deben tener la misma inclinación y cortar al eje y en puntos distintos.',
      ejemplo: { m2: 1 },
    },
    {
      texto: 'Representa y = x − 4 en r₁ e y = 0.5x + 2 en r₂. Se cruzan fuera del cuadro: resuelve el sistema y escribe la solución sin revelarla.',
      cumple: (e) => e.m1 === 1 && e.b1 === -4 && e.m2 === 0.5 && e.b2 === 2 && !e.visto && vale(e.x, 12) && vale(e.y, 8),
      ayuda: `Iguala x − 4 con 0.5x + 2, despeja x y reemplaza para hallar y. ${OCULTA}`,
      ejemplo: { b1: -4, m2: 0.5, b2: 2, x: '12', y: '8' },
    },
  ],
})

// --- C2.2 Funciones -------------------------------------------------------------------------------------------------

type TipoFuncion = 'lineal' | 'cuadratica' | 'absoluta'
interface Funciones { tipo: TipoFuncion; a: number; b: number; x: number; respuesta: string; visto: boolean }
const LETRA: Record<TipoFuncion, string> = { lineal: 'x', cuadratica: 'x²', absoluta: '|x|' }
const evaluar = (e: Funciones, x: number) => e.a * { lineal: x, cuadratica: x * x, absoluta: Math.abs(x) }[e.tipo] + e.b

function VistaFunciones({ estado: e, cambiar }: PropsVista<Funciones>) {
  const poner = (c: Partial<Funciones>) => cambiar({ ...c, visto: false })
  const regla = expresion([[e.a, LETRA[e.tipo]], [e.b, '']])
  return (
    <Mesa dibujo={
      <div className="grid w-full max-w-[32rem] grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)] items-center gap-4 @min-[54rem]:gap-8">
        <Cuadro x={6} className="w-full" curvas={[{ f: (x) => evaluar(e, x), color: 'var(--c2)' }]} descripcion={`Gráfica de la función f(x) = ${regla} en el plano cartesiano`}>
          {entre(-6, 6).filter((x) => Math.abs(evaluar(e, x)) <= 8).map((x) => <rect key={x} x={x * U - 4.5} y={-evaluar(e, x) * U - 4.5} width="9" height="9" fill="var(--c2)" />)}
        </Cuadro>
        <table className="w-full table-fixed text-center text-base font-bold tabular-nums @min-[54rem]:text-lg">
          <caption className="sr-only">Entradas y salidas de la función</caption>
          <thead><tr className="border-b-2 border-portada-texto"><th scope="col" className="py-1">x</th><th scope="col" className="py-1">f(x)</th></tr></thead>
          <tbody>{entre(-2, 3).map((x) => <tr key={x}><td className="py-1 @min-[54rem]:py-2.5">{num(x, 0)}</td><td className="py-1 @min-[54rem]:py-2.5">{num(evaluar(e, x), 2)}</td></tr>)}</tbody>
        </table>
      </div>
    } resultado={
      <Titular frase={e.visto ? `Entra ${num(e.x, 0)} y sale ${num(evaluar(e, e.x), 2)}.` : `Entra ${num(e.x, 0)}. ¿Qué sale?`}>f(x) = {regla}</Titular>
    }>
      <Opciones
        etiqueta="Tipo de regla" valor={e.tipo} alCambiar={(tipo) => poner({ tipo })}
        opciones={[{ valor: 'lineal', texto: 'ax + b' }, { valor: 'cuadratica', texto: 'ax² + b' }, { valor: 'absoluta', texto: 'a|x| + b' }]}
      />
      <Deslizador etiqueta="Multiplicar por a" valor={e.a} min={-4} max={4} paso={0.5} alCambiar={(a) => poner({ a })} />
      <Deslizador etiqueta="Sumar b" valor={e.b} min={-8} max={8} alCambiar={(b) => poner({ b })} />
      <Deslizador etiqueta="Entrada de la máquina (x)" valor={e.x} min={-12} max={12} alCambiar={(x) => poner({ x })} />
      <Campo etiqueta={`¿Qué sale de la máquina si entra ${num(e.x, 0)}?`} valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Lectura etiqueta="Salida de la máquina">f({num(e.x, 0)}) = {num(evaluar(e, e.x), 2)}</Lectura>
      </Resultado>
    </Mesa>
  )
}

const funciones = simulador<Funciones>({
  id: 'funciones', desempeno: 'C2.2', titulo: 'Máquina de funciones',
  guia: [
    'El valor de b es la salida cuando entra 0.',
    'En la regla ax + b, la salida cambia siempre lo mismo (a) cuando la entrada aumenta en 1.',
    'Compara la regla, la tabla y los puntos: son tres formas de ver la misma función.',
  ],
  inicial: { tipo: 'lineal', a: 1, b: 0, x: 5, respuesta: '', visto: false },
  Vista: VistaFunciones,
  retos: [
    {
      texto: 'Una mototaxi cobra S/ 3 por subir y S/ 2 por cada kilómetro. Arma la función del costo.',
      cumple: (e) => e.tipo === 'lineal' && e.a === 2 && e.b === 3,
      ayuda: 'Lo que se paga una sola vez es b; lo que se repite por cada kilómetro es a.',
      ejemplo: { a: 2, b: 3 },
    },
    {
      texto: 'Con la función de esa mototaxi, haz entrar 12 km y escribe el costo sin revelarlo.',
      cumple: (e) => e.tipo === 'lineal' && e.a === 2 && e.b === 3 && e.x === 12 && !e.visto && vale(e.respuesta, 27),
      ayuda: `Multiplica los kilómetros por el costo de cada uno y suma lo que se cobra por subir. ${OCULTA}`,
      ejemplo: { a: 2, b: 3, x: 12, respuesta: '27' },
    },
    {
      texto: 'Encuentra la regla ax² + b que pasa por (0, −4) y (2, 0). Luego haz entrar 9 y escribe la salida sin revelarla.',
      cumple: (e) => e.tipo === 'cuadratica' && e.a === 1 && e.b === -4 && e.x === 9 && !e.visto && vale(e.respuesta, 77),
      ayuda: `El punto (0, −4) te da b. Prueba valores de a hasta que f(2) sea 0 en la tabla. ${OCULTA}`,
      ejemplo: { tipo: 'cuadratica', b: -4, x: 9, respuesta: '77' },
    },
  ],
})

// --- C2.5 Proporcionalidad ------------------------------------------------------------------------------------------

interface Proporcionalidad { tipo: 'directa' | 'inversa'; kd: number; ki: number; x: number; respuesta: string; visto: boolean }
const RELACION = {
  directa: { x: 'Kilogramos', y: 'Soles', constante: 'y ÷ x', contexto: 'Precio de una compra según los kilogramos' },
  inversa: { x: 'Obreros', y: 'Días', constante: 'x × y', contexto: 'Días que demora una obra según los obreros' },
}
/** Tramos de una columna completa: con 18, los seis valores de la relación directa caen exactos. */
const TRAMOS = 18
const salida = (e: Proporcionalidad, x: number) => (e.tipo === 'directa' ? e.kd * x : e.ki / x)

function VistaProporcionalidad({ estado: e, cambiar }: PropsVista<Proporcionalidad>) {
  const poner = (c: Partial<Proporcionalidad>) => cambiar({ ...c, visto: false })
  const r = RELACION[e.tipo]
  const equis = entre(1, 6)
  const k = e.tipo === 'directa' ? e.kd : e.ki
  const mayor = Math.max(...equis.map((x) => salida(e, x)))
  return (
    <Mesa dibujo={
      <svg role="img" aria-label={`${r.contexto}. Relación ${e.tipo} con constante ${num(k, 2)}`} viewBox="0 0 340 226" className="w-full" fill="currentColor" fontSize="15" fontWeight="700" textAnchor="middle">
        {equis.map((x, i) => {
          const llenos = Math.round((TRAMOS * salida(e, x)) / mayor)
          return (
            <g key={x} transform={`translate(${15 + i * 54} 200)`}>
              {entre(1, TRAMOS).map((n) => <rect key={n} width="40" height="7.5" y={-n * 9.5} fill={n > llenos ? 'var(--card)' : 'var(--primary)'} fillOpacity={n > llenos ? 0.5 : 1} />)}
              <text x="20" y={-llenos * 9.5 - 6}>{num(salida(e, x), 2)}</text>
              <text x="20" y="18">{x}</text>
            </g>
          )
        })}
      </svg>
    } resultado={
      <Titular frase={`Abajo, ${r.x.toLowerCase()}. Sobre cada columna, ${r.y.toLowerCase()}.`}>{r.y} = {num(k, 2)} {e.tipo === 'directa' ? '×' : '÷'} {r.x.toLowerCase()}</Titular>
    }>
      <Opciones etiqueta="Relación" valor={e.tipo} opciones={[{ valor: 'directa', texto: 'Directa: y = k · x' }, { valor: 'inversa', texto: 'Inversa: y = k ÷ x' }]} alCambiar={(tipo) => poner({ tipo })} />
      {e.tipo === 'directa'
        ? <Deslizador etiqueta="Constante k: soles por kilogramo" valor={e.kd} min={0.5} max={10} paso={0.5} alCambiar={(kd) => poner({ kd })} />
        : <Deslizador etiqueta="Constante k: total de jornadas de la obra" valor={e.ki} min={12} max={120} paso={12} alCambiar={(ki) => poner({ ki })} />}
      <Deslizador etiqueta={`${r.x} (x) para calcular`} valor={e.x} min={1} max={20} alCambiar={(x) => poner({ x })} />
      <Campo etiqueta={`${r.y} que corresponden a x = ${e.x}`} valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Lectura etiqueta={`${r.y} para ${e.x} ${r.x.toLowerCase()}`}>{num(salida(e, e.x), 2)}</Lectura>
        <Nota>{e.tipo === 'directa' ? 'Si x se duplica, y también se duplica: el cociente y ÷ x no cambia.' : 'Si x se duplica, y se reduce a la mitad: el producto x × y no cambia.'}</Nota>
      </Resultado>
      <div className="[&>table]:w-full [&>table]:text-base">
        <Tabla columnas={[`${r.x} (x)`, `${r.y} (y)`, r.constante]} filas={equis.map((x) => [x, num(salida(e, x), 2), num(k, 2)])} />
      </div>
    </Mesa>
  )
}

const proporcionalidad = simulador<Proporcionalidad>({
  id: 'proporcionalidad', desempeno: 'C2.5', titulo: 'Proporcionalidad',
  guia: [
    'En la relación directa, y ÷ x siempre da k: las puntas de las columnas forman una recta que apunta al origen.',
    'En la relación inversa, x × y siempre da k: las puntas de las columnas forman una curva que baja.',
    'Pregúntate: si hay el doble de x, ¿necesito el doble o la mitad de y?',
  ],
  inicial: { tipo: 'directa', kd: 2, ki: 24, x: 10, respuesta: '', visto: false },
  Vista: VistaProporcionalidad,
  retos: [
    {
      texto: 'En el mercado, 3 kg de camote cuestan S/ 7.50. Ajusta la relación directa para que la tabla lo muestre.',
      cumple: (e) => e.tipo === 'directa' && e.kd === 2.5,
      ayuda: 'La constante es el precio de 1 kg: divide el costo entre los kilogramos.',
      ejemplo: { kd: 2.5 },
    },
    {
      texto: 'Cuatro obreros pintan un colegio en 12 días. Elige el tipo de relación y la constante que lo representan.',
      cumple: (e) => e.tipo === 'inversa' && e.ki === 48,
      ayuda: 'Con más obreros se tarda menos. La constante es el producto de obreros por días.',
      ejemplo: { tipo: 'inversa', ki: 48 },
    },
    {
      texto: 'Para esa misma obra, ¿cuántos días tardarían 16 obreros al mismo ritmo? Colócalo en el simulador y escribe la respuesta sin revelarla.',
      cumple: (e) => e.tipo === 'inversa' && e.ki === 48 && e.x === 16 && !e.visto && vale(e.respuesta, 3),
      ayuda: `El producto de obreros por días debe seguir siendo el mismo que con 4 obreros. ${OCULTA}`,
      ejemplo: { tipo: 'inversa', ki: 48, x: 16, respuesta: '3' },
    },
  ],
})

export default [sistemas, funciones, baldosas, balanza, proporcionalidad]
