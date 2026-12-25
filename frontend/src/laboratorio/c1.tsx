import { Minus, Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Texto } from '@/comun/Texto'
import { num, porc } from '@/lib/formato'
import { cn } from '@/lib/utils'
import { Recta } from '@/visuales/cartesianos'
import { Fraccion, Tabla } from '@/visuales/objetos'
import { Campo, OCULTA, Resultado, vale } from './c1-campo'
import { Cuenta, Dato, Datos, Deslizador, Mesa, Nota, Opciones } from './controles'
import { simulador, type PropsVista } from './tipos'

const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : a)
const simple = (a: number, b: number) => [a / mcd(a, b), b / mcd(a, b)] as const
const tex = (a: number, b: number) => `$\\frac{${a}}{${b}}$`
const dinero = (soles: number) => {
  const centimos = Math.round(soles * 100)
  return `S/ ${num(Math.floor(centimos / 100), 0)}.${String(centimos % 100).padStart(2, '0')}`
}

// --- C1.1 Fracciones ------------------------------------------------------------------------------------------------

interface Fracciones { numA: number; denA: number; numB: number; denB: number; respuesta: string; visto: boolean }

function Pintar({ nombre, n, d, alCambiar }: { nombre: string; n: number; d: number; alCambiar: (n: number, d: number) => void }) {
  return (
    <div className="grid w-full gap-2">
      <p className="flex items-center gap-2 text-lg font-bold">Fracción {nombre}: <Texto linea className="text-2xl">{tex(n, d)}</Texto></p>
      <div className="flex h-16 border-2 border-portada-texto" role="group" aria-label={`Partes de la fracción ${nombre}`}>
        {Array.from({ length: d }, (_, i) => (
          <button
            key={i} type="button" aria-pressed={i < n} aria-label={`Parte ${i + 1} de ${d}`}
            onClick={() => alCambiar(i < n ? i : i + 1, d)}
            className={cn('grid flex-1 place-items-center border-portada-texto text-xs not-last:border-r-2 focus-visible:z-1 focus-visible:-outline-offset-3 focus-visible:outline-foreground', i < n ? 'bg-(--serie-pos) text-card focus-visible:outline-card' : 'bg-card hover:bg-muted')}
          >
            {i < n ? '●' : ''}
          </button>
        ))}
      </div>
    </div>
  )
}

function Partir({ nombre, n, d, alCambiar }: { nombre: string; n: number; d: number; alCambiar: (n: number, d: number) => void }) {
  return (
    <div className="grid gap-x-5 sm:grid-cols-2">
      <Deslizador etiqueta={`Dividir ${nombre} en partes`} valor={d} min={1} max={12} alCambiar={(v) => alCambiar(Math.min(n, v), v)} />
      <Deslizador etiqueta={`Pintar partes de ${nombre}`} valor={n} min={0} max={d} alCambiar={(v) => alCambiar(v, d)} />
    </div>
  )
}

function VistaFracciones({ estado: e, cambiar }: PropsVista<Fracciones>) {
  const [a, b] = [e.numA * e.denB, e.numB * e.denA]
  const signo = a === b ? '=' : a > b ? '>' : '<'
  const ponerA = (numA: number, denA: number) => cambiar({ numA, denA, visto: false })
  const ponerB = (numB: number, denB: number) => cambiar({ numB, denB, visto: false })
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-5">
        <Pintar nombre="A" n={e.numA} d={e.denA} alCambiar={ponerA} />
        <Pintar nombre="B" n={e.numB} d={e.denB} alCambiar={ponerB} />
        <div className="grid grid-cols-2 gap-4" role="img" aria-label={`A: ${e.numA} de ${e.denA} partes. B: ${e.numB} de ${e.denB} partes.`}>
          <Fraccion num={e.numA} den={e.denA} forma="circulo" />
          <Fraccion num={e.numB} den={e.denB} forma="circulo" />
        </div>
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Dato principal etiqueta="Comparación de A con B"><Texto linea>{`${tex(e.numA, e.denA)} $${signo}$ ${tex(e.numB, e.denB)}`}</Texto></Dato>
        <Datos>
          <Dato etiqueta="A en porcentaje">{porc((100 * e.numA) / e.denA, 2)}</Dato>
          <Dato etiqueta="B en porcentaje">{porc((100 * e.numB) / e.denB, 2)}</Dato>
        </Datos>
        <Nota>
          {signo === '=' ? 'Son equivalentes: pintan la misma porción aunque tengan distinto número de partes.' : `La fracción ${signo === '>' ? 'A' : 'B'} es mayor.`}{' '}
          A simplificada: <Texto linea>{tex(...simple(e.numA, e.denA))}</Texto>; B simplificada: <Texto linea>{tex(...simple(e.numB, e.denB))}</Texto>.
        </Nota>
      </Resultado>
    }>
      <Partir nombre="A" n={e.numA} d={e.denA} alCambiar={ponerA} />
      <Partir nombre="B" n={e.numB} d={e.denB} alCambiar={ponerB} />
      <Campo etiqueta="Tu cálculo (por ejemplo, la diferencia entre los porcentajes)" valor={e.respuesta} ejemplo="12.5" alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const fracciones = simulador<Fracciones>({
  id: 'fracciones', desempeno: 'C1.1', titulo: 'Fracciones y porcentajes',
  descripcion: 'Divide una barra en partes iguales, pinta algunas y compara la porción con otra fracción.',
  guia: [
    'El denominador dice en cuántas partes divides; el numerador, cuántas pintas.',
    'Dos barras pintadas hasta el mismo lugar representan fracciones equivalentes.',
    'Para obtener el porcentaje, imagina la barra dividida en 100 partes.',
  ],
  inicial: { numA: 1, denA: 2, numB: 1, denB: 3, respuesta: '', visto: false },
  Vista: VistaFracciones,
  retos: [
    {
      texto: 'Una pizza se cortó en 4 partes iguales y se comieron 3. Represéntala en la fracción A.',
      cumple: (e) => e.numA === 3 && e.denA === 4,
      ayuda: 'Divide A en tantas partes como tiene la pizza y pinta las que se comieron.',
      ejemplo: { numA: 3, denA: 4 },
    },
    {
      texto: 'Representa dos tercios en A (2 de 3 partes) y construye en B una fracción equivalente con más partes.',
      cumple: (e) => e.numA === 2 && e.denA === 3 && e.denB > 3 && e.numB * 3 === e.denB * 2,
      ayuda: 'Multiplica numerador y denominador por el mismo número. Las dos barras deben quedar pintadas hasta el mismo lugar.',
      ejemplo: { numA: 2, denA: 3, numB: 4, denB: 6 },
    },
    {
      texto: 'En el aula A, 5 de cada 8 estudiantes desayunan quinua; en el aula B, 3 de cada 5. Represéntalo y, sin revelar el resultado, escribe cuántos puntos porcentuales más tiene A.',
      cumple: (e) => e.numA === 5 && e.denA === 8 && e.numB === 3 && e.denB === 5 && !e.visto && vale(e.respuesta, 2.5),
      ayuda: `Divide cada numerador entre su denominador, multiplica por 100 y resta. ${OCULTA}`,
      ejemplo: { numA: 5, denA: 8, numB: 3, denB: 5, respuesta: '2.5' },
    },
  ],
})

// --- C1.2 Descuentos ------------------------------------------------------------------------------------------------

interface Descuentos { precio: number; desc1: number; desc2: number; igv: 'no' | 'si'; respuesta: string; visto: boolean }

function pasosDePrecio(e: Descuentos) {
  const primero = (e.precio * (100 - e.desc1)) / 100
  const segundo = (primero * (100 - e.desc2)) / 100
  return [
    { nombre: 'Precio de lista', valor: e.precio },
    { nombre: `Primer descuento (−${e.desc1} %)`, valor: primero },
    ...(e.desc2 ? [{ nombre: `Segundo descuento (−${e.desc2} %)`, valor: segundo }] : []),
    ...(e.igv === 'si' ? [{ nombre: 'Más IGV (18 %)', valor: segundo * 1.18 }] : []),
  ]
}
const precioFinal = (e: Descuentos) => pasosDePrecio(e).at(-1)!.valor

/** El precio de lista son 100 hilos: los llenos se pagan. */
function Hilos({ llenos }: { llenos: number }) {
  return (
    <svg viewBox="-0.5 -0.5 200 60" role="img" aria-label="Tejido de 100 hilos: los llenos son lo que pagas y los vacíos, lo que te ahorras" className="w-full">
      {Array.from({ length: 100 }, (_, i) => {
        const [x, y] = [(i % 20) * 10, Math.floor(i / 20) * 12]
        return (
          <g key={i}>
            <rect x={x} y={y} width={9 * Math.min(1, Math.max(0, llenos - i))} height="11" fill="var(--primary)" />
            {i + 1 > llenos && <rect x={x + 0.4} y={y + 0.4} width="8.2" height="10.2" fill="none" stroke="currentColor" strokeWidth="0.8" />}
          </g>
        )
      })}
    </svg>
  )
}

function VistaDescuentos({ estado: e, cambiar }: PropsVista<Descuentos>) {
  const poner = (c: Partial<Descuentos>) => cambiar({ ...c, visto: false })
  const pasos = pasosDePrecio(e)
  const queda = ((100 - e.desc1) * (100 - e.desc2)) / 100
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-3">
        <Hilos llenos={queda} />
        <Nota>{e.visto ? `Quedan ${num(queda, 2)} de 100 hilos: pagas el ${porc(queda, 2)}${e.igv === 'si' ? ' del precio de lista, más el IGV' : ''}.` : 'Los hilos vacíos son lo que te ahorras.'}</Nota>
        <ol className="grid divide-y border-y">
          {pasos.map((p, i) => (
            <li key={i} className="flex justify-between gap-3 py-2">
              <span>{p.nombre}</span>
              <span className="font-bold tabular-nums">{i === 0 || e.visto ? dinero(p.valor) : 'S/ ?'}</span>
            </li>
          ))}
        </ol>
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Datos>
          <Dato principal etiqueta="Pagas">{dinero(precioFinal(e))}</Dato>
          {e.igv === 'no' && <Dato etiqueta="Ahorras">{dinero(e.precio - precioFinal(e))}</Dato>}
          <Dato etiqueta="Descuento único equivalente">{porc(100 - queda, 2)}</Dato>
        </Datos>
        {e.desc1 > 0 && e.desc2 > 0 && <Nota>Los descuentos seguidos no se suman: el segundo se calcula sobre un precio ya rebajado.</Nota>}
      </Resultado>
    }>
      <Deslizador etiqueta="Precio de lista" valor={e.precio} min={10} max={500} paso={10} mostrar={dinero(e.precio)} alCambiar={(precio) => poner({ precio })} />
      <Deslizador etiqueta="Primer descuento" valor={e.desc1} min={0} max={70} paso={5} unidad="%" alCambiar={(desc1) => poner({ desc1 })} />
      <Deslizador etiqueta="Segundo descuento, sobre lo que queda" valor={e.desc2} min={0} max={50} paso={5} unidad="%" alCambiar={(desc2) => poner({ desc2 })} />
      <Opciones etiqueta="Impuesto" valor={e.igv} opciones={[{ valor: 'no', texto: 'Sin agregar IGV' }, { valor: 'si', texto: 'Agregar IGV 18 %' }]} alCambiar={(igv) => poner({ igv })} />
      {e.visto && e.desc1 > 0 && <Cuenta>{dinero(e.precio)} × {e.desc1} ÷ 100 = {dinero((e.precio * e.desc1) / 100)}</Cuenta>}
      <Campo etiqueta="¿Cuánto se paga al final? (en soles)" valor={e.respuesta} ejemplo="45.50" alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const descuentos = simulador<Descuentos>({
  id: 'descuentos', desempeno: 'C1.2', titulo: 'Tienda de descuentos',
  descripcion: 'Aplica uno o dos descuentos y el IGV, y mira cómo cambia el precio paso a paso.',
  guia: [
    'Un descuento del 20 % significa que pagas el 80 %.',
    'El segundo descuento se aplica al precio que quedó, no al precio de lista.',
    'El IGV (18 %) se suma al final, sobre el precio ya rebajado.',
  ],
  inicial: { precio: 100, desc1: 10, desc2: 0, igv: 'no', respuesta: '', visto: false },
  Vista: VistaDescuentos,
  retos: [
    {
      texto: 'Una mochila cuesta S/ 120 y tiene un solo descuento de 25 %, sin agregar IGV. Arma la venta y escribe cuánto se paga, sin revelar el resultado.',
      cumple: (e) => e.precio === 120 && e.desc1 === 25 && e.desc2 === 0 && e.igv === 'no' && !e.visto && vale(e.respuesta, 90),
      ayuda: `Si descuentan la cuarta parte, pagas las otras tres cuartas partes. ${OCULTA}`,
      ejemplo: { precio: 120, desc1: 25, respuesta: '90' },
    },
    {
      texto: 'Una casaca de S/ 80 se vende a S/ 54, sin agregar IGV. Descubre dos descuentos seguidos que lo consigan.',
      cumple: (e) => e.precio === 80 && e.desc1 > 0 && e.desc2 > 0 && e.igv === 'no' && Math.abs(precioFinal(e) - 54) < 0.001,
      ayuda: 'Prueba un primer descuento pequeño y revela el precio; luego busca qué parte de ese precio son S/ 54.',
      ejemplo: { precio: 80, desc1: 10, desc2: 25 },
    },
    {
      texto: 'Una licuadora figura a S/ 200 sin IGV. Aplica 20 % y luego 10 % de descuento, agrega el IGV y escribe el precio final sin revelarlo.',
      cumple: (e) => e.precio === 200 && e.desc1 === 20 && e.desc2 === 10 && e.igv === 'si' && !e.visto && vale(e.respuesta, 169.92),
      ayuda: `Multiplica por 0.80, luego por 0.90 y al final por 1.18. ${OCULTA}`,
      ejemplo: { precio: 200, desc1: 20, desc2: 10, igv: 'si', respuesta: '169.92' },
    },
  ],
})

// --- C1.3 Conversor -------------------------------------------------------------------------------------------------

interface Conversor { modo: 'fraccion' | 'decimal' | 'porcentaje'; num: number; den: number; centesimas: number; respuesta: string; visto: boolean }

/** División larga: cuando un resto se repite, también se repiten las cifras. */
function decimalDe(a: number, b: number) {
  const cifras: number[] = []
  const restos = new Map<number, number>()
  let resto = a % b
  while (resto && !restos.has(resto)) {
    restos.set(resto, cifras.length)
    cifras.push(Math.floor((resto * 10) / b))
    resto = (resto * 10) % b
  }
  const corte = resto ? restos.get(resto)! : cifras.length
  return { entero: Math.floor(a / b), fijas: cifras.slice(0, corte).join(''), periodo: cifras.slice(corte).join('') }
}

function VistaConversor({ estado: e, cambiar }: PropsVista<Conversor>) {
  const poner = (c: Partial<Conversor>) => cambiar({ ...c, visto: false })
  const [a, b] = e.modo === 'fraccion' ? [e.num, e.den] : [e.centesimas, 100]
  const { entero, fijas, periodo } = decimalDe(a, b)
  const texDecimal = `$${entero}${fijas || periodo ? '.' : ''}${fijas}${periodo && `\\overline{${periodo}}`}$`
  const punto = { fraccion: `${e.num}/${e.den}`, decimal: num(e.centesimas / 100, 2), porcentaje: `${e.centesimas} %` }[e.modo]
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-5">
        <div role="img" aria-label={`Recta numérica de 0 a 2 con el punto ${punto}`}>
          <Recta min={0} max={2} divisiones={e.modo === 'fraccion' ? e.den : 10} puntos={[{ x: a / b, etiqueta: punto }]} />
        </div>
        <div className="mx-auto w-full max-w-sm" role="img" aria-label={`Porción que representa ${punto}`}>
          <Fraccion num={a} den={b} forma={e.modo === 'fraccion' ? 'barra' : 'cuadricula'} />
        </div>
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Datos>
          <Dato etiqueta="Fracción"><Texto linea>{tex(...simple(a, b))}</Texto></Dato>
          <Dato etiqueta="Decimal"><Texto linea>{texDecimal}</Texto></Dato>
          <Dato etiqueta="Porcentaje">{porc((100 * a) / b, 2)}</Dato>
        </Datos>
        <Nota>
          {periodo
            ? `Decimal periódico: ${periodo.length > 1 ? `las cifras ${periodo} se repiten` : `la cifra ${periodo} se repite`} sin fin. La raya las señala y el porcentaje está redondeado.`
            : 'Decimal exacto: la división termina.'}
        </Nota>
      </Resultado>
    }>
      <Opciones
        etiqueta="Escribo el número como" valor={e.modo} alCambiar={(modo) => poner({ modo })}
        opciones={[{ valor: 'fraccion', texto: 'Fracción' }, { valor: 'decimal', texto: 'Decimal' }, { valor: 'porcentaje', texto: 'Porcentaje' }]}
      />
      {e.modo === 'fraccion'
        ? (
          <>
            <Deslizador etiqueta="Partes de cada unidad (denominador)" valor={e.den} min={1} max={12} alCambiar={(den) => poner({ den, num: Math.min(e.num, 2 * den) })} />
            <Deslizador etiqueta="Partes que avanzo (numerador)" valor={e.num} min={0} max={2 * e.den} alCambiar={(n) => poner({ num: n })} />
          </>
        )
        : <Deslizador etiqueta={e.modo === 'decimal' ? 'Número decimal' : 'Porcentaje'} valor={e.centesimas} min={0} max={200} paso={5} mostrar={punto} alCambiar={(centesimas) => poner({ centesimas })} />}
      <Campo etiqueta="Tu conversión" valor={e.respuesta} ejemplo="3/4 o 0.75" alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const conversor = simulador<Conversor>({
  id: 'conversor', desempeno: 'C1.3', titulo: 'Conversor de números',
  descripcion: 'Un mismo punto de la recta puede escribirse como fracción, decimal o porcentaje.',
  guia: [
    'De fracción a decimal: divide el numerador entre el denominador.',
    'De decimal a porcentaje: multiplica por 100.',
    'Si el denominador ya simplificado tiene un factor primo distinto de 2 y 5, el decimal es periódico.',
  ],
  inicial: { modo: 'fraccion', num: 1, den: 2, centesimas: 25, respuesta: '', visto: false },
  Vista: VistaConversor,
  retos: [
    {
      texto: 'En modo fracción y con cada unidad dividida en 4 partes, ubica en la recta el número 1.5.',
      cumple: (e) => e.modo === 'fraccion' && e.den === 4 && e.num === 6,
      ayuda: 'Una unidad son 4 cuartos. ¿Cuántos cuartos más hay en media unidad?',
      ejemplo: { num: 6, den: 4 },
    },
    {
      texto: 'Encuentra una fracción menor que 1 cuyo decimal sea periódico y que no equivalga a tercios.',
      cumple: (e) => e.modo === 'fraccion' && e.num < e.den && !!decimalDe(e.num, e.den).periodo && simple(e.num, e.den)[1] !== 3,
      ayuda: 'Busca un denominador con un factor distinto de 2 y 5, y revisa que la fracción no se simplifique a tercios.',
      ejemplo: { num: 1, den: 6 },
    },
    {
      texto: 'En una feria del Cusco, el 35 % de los puestos vende textiles. Ubica 35 % en modo porcentaje y, sin revelar, escribe la fracción ya simplificada.',
      cumple: (e) => e.modo === 'porcentaje' && e.centesimas === 35 && !e.visto && e.respuesta.replace(/\s/g, '') === '7/20',
      ayuda: `Escribe 35 sobre 100 y divide ambos números entre el mayor divisor que comparten. ${OCULTA}`,
      ejemplo: { modo: 'porcentaje', centesimas: 35, respuesta: '7/20' },
    },
  ],
})

// --- C1.4 Mercado ---------------------------------------------------------------------------------------------------

const PRODUCTOS = [
  { nombre: 'Papa amarilla', precio: 2.5, paso: 0.5, unidad: 'kg' },
  { nombre: 'Camote', precio: 2.2, paso: 0.5, unidad: 'kg' },
  { nombre: 'Palta', precio: 8.4, paso: 0.5, unidad: 'kg' },
  { nombre: 'Quinua', precio: 12, paso: 0.5, unidad: 'kg' },
  { nombre: 'Queso fresco', precio: 18, paso: 0.5, unidad: 'kg' },
  { nombre: 'Huevos', precio: 7.5, paso: 1, unidad: 'docena' },
]
interface Mercado { cantidades: number[]; presupuesto: number; respuesta: string; visto: boolean }
const totalDe = (e: Mercado) => Math.round(e.cantidades.reduce((s, c, i) => s + c * PRODUCTOS[i].precio, 0) * 100) / 100
const distintos = (e: Mercado) => e.cantidades.filter(Boolean).length

function VistaMercado({ estado: e, cambiar }: PropsVista<Mercado>) {
  const vuelto = e.presupuesto - totalDe(e)
  const mover = (i: number, d: number) => cambiar((s) => ({
    cantidades: s.cantidades.map((c, j) => (j === i ? Math.min(9, Math.max(0, c + d)) : c)), visto: false,
  }))
  return (
    <Mesa dibujo={
      <ul className="grid w-full divide-y border-y">
        {PRODUCTOS.map((p, i) => (
          <li key={p.nombre} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
            <div>
              <p className="text-lg leading-6 font-bold">{p.nombre}</p>
              <p className="tabular-nums">
                {dinero(p.precio)} por {p.unidad}{e.visto && e.cantidades[i] > 0 && ` · subtotal ${dinero(p.precio * e.cantidades[i])}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label={`Quitar ${p.nombre}`} disabled={!e.cantidades[i]} onClick={() => mover(i, -p.paso)}><Minus /></Button>
              <output className="w-18 text-center text-lg font-extrabold tabular-nums" aria-label={`Cantidad de ${p.nombre}`}>{num(e.cantidades[i], 1)} {p.unidad === 'kg' ? 'kg' : 'doc.'}</output>
              <Button variant="outline" size="icon" aria-label={`Agregar ${p.nombre}`} disabled={e.cantidades[i] >= 9} onClick={() => mover(i, p.paso)}><Plus /></Button>
            </div>
          </li>
        ))}
      </ul>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Datos>
          <Dato principal etiqueta="Total de la compra">{dinero(totalDe(e))}</Dato>
          <Dato etiqueta={vuelto < 0 ? 'Me falta' : 'Vuelto'}>{dinero(Math.abs(vuelto))}</Dato>
        </Datos>
        <Nota>{vuelto < 0 ? 'El dinero no alcanza: quita algún producto.' : 'El dinero alcanza para la compra.'}</Nota>
      </Resultado>
    }>
      <Deslizador etiqueta="Dinero que llevo" valor={e.presupuesto} min={10} max={100} paso={10} mostrar={dinero(e.presupuesto)} alCambiar={(presupuesto) => cambiar({ presupuesto, visto: false })} />
      <Campo etiqueta="¿Cuánto recibo de vuelto? (en soles)" valor={e.respuesta} ejemplo="12.50" alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const mercado = simulador<Mercado>({
  id: 'mercado', desempeno: 'C1.4', titulo: 'Mercado',
  descripcion: 'Arma una compra en el mercado, estima el total y calcula el vuelto.',
  guia: [
    'Multiplica el precio de cada producto por la cantidad.',
    'Suma los subtotales y réstalos del dinero que llevas.',
    'Antes de revelar, estima: ¿te alcanzará?',
  ],
  inicial: { cantidades: [0, 0, 0, 0, 0, 0], presupuesto: 50, respuesta: '', visto: false },
  Vista: VistaMercado,
  retos: [
    {
      texto: 'Llevas S/ 30. Compra por lo menos 3 productos distintos sin pasarte de ese dinero.',
      cumple: (e) => e.presupuesto === 30 && distintos(e) >= 3 && totalDe(e) <= 30,
      ayuda: 'Pon S/ 30 en el dinero que llevas, elige tres productos y revela el total para saber si te alcanza.',
      ejemplo: { presupuesto: 30, cantidades: [1, 1, 1, 0, 0, 0] },
    },
    {
      texto: 'Compra solo 3 kg de papa amarilla y 1.5 kg de palta, y paga con S/ 50. Escribe el vuelto sin revelarlo.',
      cumple: (e) => e.presupuesto === 50 && String(e.cantidades) === '3,0,1.5,0,0,0' && !e.visto && vale(e.respuesta, 29.9),
      ayuda: `Multiplica cada precio por su cantidad, suma y resta de 50. ${OCULTA}`,
      ejemplo: { cantidades: [3, 0, 1.5, 0, 0, 0], respuesta: '29.90' },
    },
    {
      texto: 'Con S/ 40, arma una compra de por lo menos 3 productos distintos que cueste exactamente S/ 40.',
      cumple: (e) => e.presupuesto === 40 && distintos(e) >= 3 && totalDe(e) === 40,
      ayuda: 'Combina productos cuyo precio termine en .50, como la papa y los huevos, y completa con medios kilos de quinua.',
      ejemplo: { presupuesto: 40, cantidades: [1, 0, 0, 2.5, 0, 1] },
    },
  ],
})

// --- C1.5 Razones ---------------------------------------------------------------------------------------------------

interface Razones { a: number; b: number; c: number; d: number; respuesta: string; visto: boolean }

function Jarra({ nombre, maracuya, agua }: { nombre: string; maracuya: number; agua: number }) {
  return (
    <div className="grid content-start gap-2">
      <p className="text-lg font-bold">Jarra {nombre} <span className="tabular-nums">({maracuya} : {agua})</span></p>
      <div className="flex flex-wrap gap-1" role="img" aria-label={`Jarra ${nombre}: ${maracuya} vasos de maracuyá y ${agua} de agua`}>
        {Array.from({ length: maracuya + agua }, (_, i) => (
          <span key={i} className={cn('grid h-11 w-8 place-items-center border-2 border-t-0 text-sm font-bold', i < maracuya ? 'border-aviso bg-aviso-suave text-aviso' : 'border-c1 bg-card text-c1')}>
            {i < maracuya ? 'M' : 'A'}
          </span>
        ))}
      </div>
    </div>
  )
}

function VistaRazones({ estado: e, cambiar }: PropsVista<Razones>) {
  const poner = (c: Partial<Razones>) => cambiar({ ...c, visto: false })
  const [ra, rb] = simple(e.a, e.b)
  const diferencia = e.a * e.d - e.c * e.b
  return (
    <Mesa dibujo={
      <div className="grid w-full gap-5 sm:grid-cols-2">
        <Jarra nombre="A" maracuya={e.a} agua={e.b} />
        <Jarra nombre="B" maracuya={e.c} agua={e.d} />
        <p className="sm:col-span-2">M: vaso de concentrado de maracuyá · A: vaso de agua</p>
      </div>
    } resultado={
      <Resultado visto={e.visto} alCambiar={(visto) => cambiar({ visto })}>
        <Datos>
          <Dato etiqueta="A simplificada">{ra} : {rb}</Dato>
          <Dato etiqueta="B simplificada">{simple(e.c, e.d).join(' : ')}</Dato>
          <Dato etiqueta="Maracuyá en la mezcla A">{porc((100 * e.a) / (e.a + e.b), 1)}</Dato>
          <Dato etiqueta="Maracuyá en la mezcla B">{porc((100 * e.c) / (e.c + e.d), 1)}</Dato>
        </Datos>
        <Nota>{diferencia === 0 ? 'Las razones son equivalentes: ambas jarras tienen el mismo sabor.' : `La jarra ${diferencia > 0 ? 'A' : 'B'} tiene un sabor más intenso.`}</Nota>
        <Tabla titulo="Razones equivalentes a la jarra A" columnas={['Maracuyá', 'Agua']} filas={[1, 2, 3, 4].map((k) => [ra * k, rb * k])} />
      </Resultado>
    }>
      <div className="grid gap-x-5 sm:grid-cols-2">
        <Deslizador etiqueta="Maracuyá en A" valor={e.a} min={1} max={12} alCambiar={(a) => poner({ a })} />
        <Deslizador etiqueta="Agua en A" valor={e.b} min={1} max={12} alCambiar={(b) => poner({ b })} />
        <Deslizador etiqueta="Maracuyá en B" valor={e.c} min={1} max={12} alCambiar={(c) => poner({ c })} />
        <Deslizador etiqueta="Agua en B" valor={e.d} min={1} max={12} alCambiar={(d) => poner({ d })} />
      </div>
      <Campo etiqueta="Tu cálculo (una razón o un porcentaje)" valor={e.respuesta} ejemplo="2:5 o 40" alCambiar={(respuesta) => cambiar({ respuesta })} />
    </Mesa>
  )
}

const razones = simulador<Razones>({
  id: 'razones', desempeno: 'C1.5', titulo: 'Mezcla de razones',
  descripcion: 'Prepara refresco de maracuyá en dos jarras y compara su sabor con razones.',
  guia: [
    'La razón 2 : 3 se lee «2 vasos de maracuyá por cada 3 de agua».',
    'Si multiplicas ambos términos por el mismo número, el sabor no cambia.',
    'La razón compara una parte con la otra; el porcentaje compara una parte con toda la mezcla.',
  ],
  inicial: { a: 2, b: 3, c: 4, d: 5, respuesta: '', visto: false },
  Vista: VistaRazones,
  retos: [
    {
      texto: 'La jarra A lleva 2 vasos de maracuyá y 3 de agua. Prepara en B más refresco con el mismo sabor.',
      cumple: (e) => e.a === 2 && e.b === 3 && e.c > 2 && e.c * 3 === e.d * 2,
      ayuda: 'Duplica o triplica los dos ingredientes de A, no solo uno.',
      ejemplo: { c: 4, d: 6 },
    },
    {
      texto: 'Mezcla en A 9 vasos de maracuyá con 12 de agua. Sin revelar, escribe la razón simplificada con dos puntos.',
      cumple: (e) => e.a === 9 && e.b === 12 && !e.visto && /^3[:/]4$/.test(e.respuesta.replace(/\s/g, '')),
      ayuda: `Divide ambos términos entre su máximo común divisor. ${OCULTA}`,
      ejemplo: { a: 9, b: 12, respuesta: '3:4' },
    },
    {
      texto: 'Pon en A 3 de maracuyá y 5 de agua; en B usa 12 vasos en total con un sabor más intenso que A. Sin revelar, escribe qué porcentaje de la mezcla A es maracuyá.',
      cumple: (e) => e.a === 3 && e.b === 5 && e.c + e.d === 12 && e.c * 5 > e.d * 3 && !e.visto && vale(e.respuesta, 37.5),
      ayuda: `El total de A son 8 vasos: calcula qué parte es maracuyá. En B debe haber una parte mayor. ${OCULTA}`,
      ejemplo: { a: 3, b: 5, c: 5, d: 7, respuesta: '37.5' },
    },
  ],
})

export default [fracciones, descuentos, conversor, mercado, razones]
