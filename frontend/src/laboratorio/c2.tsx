import { num } from '@/lib/formato'
import { Lineas, Plano } from '@/visuales/cartesianos'
import { Tabla } from '@/visuales/objetos'
import { Campo, OCULTA, Resultado, vale } from './c1-campo'
import { balanza, baldosas, expresion } from './c2-fichas'
import { Dato, Deslizador, Mesa, Nota, Opciones } from './controles'
import { simulador, type PropsVista } from './tipos'

// --- C2.1 Sistemas --------------------------------------------------------------------------------------------------

interface Sistemas { m1: number; b1: number; m2: number; b2: number; x: string; y: string; visto: boolean }
const recta = (m: number, b: number) => `y = ${expresion([[m, 'x'], [b, '']])}`

function VistaSistemas({ estado: e, cambiar }: PropsVista<Sistemas>) {
  const poner = (c: Partial<Sistemas>) => cambiar({ ...c, visto: false })
  const x = (e.b2 - e.b1) / (e.m1 - e.m2)
  const y = e.m1 * x + e.b1
  const caso = e.m1 !== e.m2 ? 'unica' : e.b1 === e.b2 ? 'coincidentes' : 'paralelas'
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-2">
        <div role="img" aria-label={`Plano cartesiano de −8 a 8 con las rectas ${recta(e.m1, e.b1)} y ${recta(e.m2, e.b2)}`}>
          <Plano rango={[-8, 8, -8, 8]} rectas={[{ m: e.m1, b: e.b1, etiqueta: 'r₁' }, { m: e.m2, b: e.b2, etiqueta: 'r₂' }]} puntos={e.visto && caso === 'unica' ? [{ x, y, etiqueta: 'Solución' }] : []} />
        </div>
        <p className="text-center text-lg font-bold tabular-nums">r₁: {recta(e.m1, e.b1)}<br />r₂: {recta(e.m2, e.b2)}</p>
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        {caso === 'unica'
          ? (
            <>
              <Dato principal etiqueta="Una solución">({num(x, 2)}, {num(y, 2)})</Dato>
              <Nota>
                Se igualan las dos expresiones: {expresion([[e.m1, 'x'], [e.b1, '']])} = {expresion([[e.m2, 'x'], [e.b2, '']])}; entonces {expresion([[e.m1 - e.m2, 'x']])} = {num(e.b2 - e.b1, 2)} y x = {num(x, 2)}.
                {(Math.abs(x) > 8 || Math.abs(y) > 8) && ' El punto está fuera del cuadro: por eso conviene saber calcularlo.'}
              </Nota>
            </>
          )
          : (
            <>
              <Dato principal etiqueta="Número de soluciones">{caso === 'paralelas' ? 'Ninguna' : 'Infinitas'}</Dato>
              <Nota>{caso === 'paralelas' ? 'Las rectas son paralelas: tienen la misma pendiente y distinto corte, así que nunca se cruzan.' : 'Las dos ecuaciones describen la misma recta: todos sus puntos son solución.'}</Nota>
            </>
          )}
      </Resultado>
    }>
      <Deslizador etiqueta="Pendiente de r₁" valor={e.m1} min={-4} max={4} paso={0.5} alCambiar={(m1) => poner({ m1 })} />
      <Deslizador etiqueta="Corte de r₁ con el eje y" valor={e.b1} min={-8} max={8} alCambiar={(b1) => poner({ b1 })} />
      <Deslizador etiqueta="Pendiente de r₂" valor={e.m2} min={-4} max={4} paso={0.5} alCambiar={(m2) => poner({ m2 })} />
      <Deslizador etiqueta="Corte de r₂ con el eje y" valor={e.b2} min={-8} max={8} alCambiar={(b2) => poner({ b2 })} />
      <div className="grid grid-cols-2 items-end gap-3">
        <Campo etiqueta="x de la solución" valor={e.x} alCambiar={(v) => cambiar({ x: v })} />
        <Campo etiqueta="y de la solución" valor={e.y} alCambiar={(v) => cambiar({ y: v })} />
      </div>
    </Mesa>
  )
}

const sistemas = simulador<Sistemas>({
  id: 'sistemas', desempeno: 'C2.1', titulo: 'Intersección de rectas',
  descripcion: 'Cada ecuación es una recta. La solución del sistema es el punto que pertenece a las dos.',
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
const entre = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

function VistaFunciones({ estado: e, cambiar }: PropsVista<Funciones>) {
  const poner = (c: Partial<Funciones>) => cambiar({ ...c, visto: false })
  const regla = expresion([[e.a, LETRA[e.tipo]], [e.b, '']])
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-4">
        <p className="text-center font-heading text-[1.6rem] font-extrabold tabular-nums [font-stretch:125%]">f(x) = {regla}</p>
        <div role="img" aria-label={`Puntos de la función f(x) = ${regla} en el plano cartesiano`}>
          <Plano
            rango={[-6, 6, -8, 8]} rectas={e.tipo === 'lineal' ? [{ m: e.a, b: e.b }] : []}
            puntos={entre(-6, 6).map((x) => ({ x, y: evaluar(e, x) })).filter((p) => Math.abs(p.y) <= 8)}
          />
        </div>
        <Tabla columnas={['Entrada x', 'Salida f(x)']} filas={entre(-2, 3).map((x) => [num(x, 0), num(evaluar(e, x), 2)])} />
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Dato principal etiqueta="Salida de la máquina">f({num(e.x, 0)}) = {num(evaluar(e, e.x), 2)}</Dato>
      </Resultado>
    }>
      <Opciones
        etiqueta="Tipo de regla" valor={e.tipo} alCambiar={(tipo) => poner({ tipo })}
        opciones={[{ valor: 'lineal', texto: 'ax + b' }, { valor: 'cuadratica', texto: 'ax² + b' }, { valor: 'absoluta', texto: 'a|x| + b' }]}
      />
      <Deslizador etiqueta="Multiplicar por a" valor={e.a} min={-4} max={4} paso={0.5} alCambiar={(a) => poner({ a })} />
      <Deslizador etiqueta="Sumar b" valor={e.b} min={-8} max={8} alCambiar={(b) => poner({ b })} />
      <Deslizador etiqueta="Entrada de la máquina (x)" valor={e.x} min={-12} max={12} alCambiar={(x) => poner({ x })} />
      <Campo etiqueta={`¿Qué sale de la máquina si entra ${num(e.x, 0)}?`} valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const funciones = simulador<Funciones>({
  id: 'funciones', desempeno: 'C2.2', titulo: 'Máquina de funciones',
  descripcion: 'Entra un número, la máquina aplica la regla y sale otro. Cada entrada tiene una sola salida.',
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
const salida = (e: Proporcionalidad, x: number) => (e.tipo === 'directa' ? e.kd * x : e.ki / x)

function VistaProporcionalidad({ estado: e, cambiar }: PropsVista<Proporcionalidad>) {
  const poner = (c: Partial<Proporcionalidad>) => cambiar({ ...c, visto: false })
  const r = RELACION[e.tipo]
  const equis = entre(1, 6)
  const k = e.tipo === 'directa' ? e.kd : e.ki
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-4">
        <div role="img" aria-label={`${r.contexto}. Relación ${e.tipo} con constante ${num(k, 2)}`}>
          <Lineas titulo={r.contexto} x={equis.map(String)} series={[{ nombre: r.y, valores: equis.map((x) => salida(e, x)) }]} ejeX={r.x} ejeY={r.y} />
        </div>
        <Tabla columnas={[`${r.x} (x)`, `${r.y} (y)`, r.constante]} filas={equis.map((x) => [x, num(salida(e, x), 2), num(k, 2)])} />
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Dato principal etiqueta={`${r.y} para ${e.x} ${r.x.toLowerCase()}`}>{num(salida(e, e.x), 2)}</Dato>
        <Nota>{e.tipo === 'directa' ? 'Si x se duplica, y también se duplica: el cociente y ÷ x no cambia.' : 'Si x se duplica, y se reduce a la mitad: el producto x × y no cambia.'}</Nota>
      </Resultado>
    }>
      <Opciones etiqueta="Relación" valor={e.tipo} opciones={[{ valor: 'directa', texto: 'Directa: y = k · x' }, { valor: 'inversa', texto: 'Inversa: y = k ÷ x' }]} alCambiar={(tipo) => poner({ tipo })} />
      {e.tipo === 'directa'
        ? <Deslizador etiqueta="Constante k: soles por kilogramo" valor={e.kd} min={0.5} max={10} paso={0.5} alCambiar={(kd) => poner({ kd })} />
        : <Deslizador etiqueta="Constante k: total de jornadas de la obra" valor={e.ki} min={12} max={120} paso={12} alCambiar={(ki) => poner({ ki })} />}
      <Deslizador etiqueta={`${r.x} (x) para calcular`} valor={e.x} min={1} max={20} alCambiar={(x) => poner({ x })} />
      <Campo etiqueta={`${r.y} que corresponden a x = ${e.x}`} valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const proporcionalidad = simulador<Proporcionalidad>({
  id: 'proporcionalidad', desempeno: 'C2.5', titulo: 'Proporcionalidad',
  descripcion: 'Compara dos relaciones: una crece al mismo ritmo y la otra disminuye para conservar un producto.',
  guia: [
    'En la relación directa, y ÷ x siempre da k: la gráfica es recta y apunta al origen.',
    'En la relación inversa, x × y siempre da k: la gráfica es una curva que baja.',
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
