import { Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { conSigno, num } from '@/lib/formato'
import { Tabla } from '@/visuales/objetos'
import { marcas } from '@/visuales/util'
import { Campo } from './c1-campo'
import { Lienzo, cerca, type Punto } from './c3-comun'
import { Deslizador, Lectura, Lecturas, Mesa, Opciones, Titular } from './controles'
import { simulador } from './tipos'

const suma = (v: number[]) => v.reduce((a, b) => a + b, 0)

// --- Tabla de datos -------------------------------------------------------------------------------------------------

interface Fila { nombre: string; valor: string }

/** Una casilla vacía es un dato que falta, no un cero. */
export function medirDatos(filas: Fila[]) {
  const datos = filas.filter((f) => f.valor.trim() !== '').map((f) => Number(f.valor)).filter((v) => v >= 0 && v <= 1000).sort((a, b) => a - b)
  const n = datos.length
  if (!n) return null
  const veces = new Map<number, number>()
  for (const d of datos) veces.set(d, (veces.get(d) ?? 0) + 1)
  const maximo = Math.max(...veces.values())
  // Si varios valores se repiten lo mismo, ninguno destaca y no hay moda.
  const hayModa = veces.size === 1 ? n > 1 : maximo * veces.size !== n
  return {
    datos, media: suma(datos) / n, mediana: (datos[Math.floor((n - 1) / 2)] + datos[Math.floor(n / 2)]) / 2,
    moda: hayModa ? [...veces].filter(([, v]) => v === maximo).map(([d]) => d) : [],
    rango: datos[n - 1] - datos[0],
  }
}

/** Cada día es una urdimbre que se teje hasta su valor. Los hilos solo adornan: la altura sale del dato. */
function Telar({ filas, media, mediana }: { filas: Fila[]; media: number; mediana: number }) {
  const valores = filas.map((f) => Number(f.valor))
  const tope = marcas(0, Math.max(1, ...valores)).at(-1)!
  const ancho = 320 / filas.length
  const px = (i: number) => 24 + ancho * i
  const py = (v: number) => 196 - (170 * v) / tope
  const inclinar = filas.some((f) => f.nombre.length * 7.5 > ancho)
  const lineas = [{ y: py(media), color: 'var(--c2)', dash: undefined }, { y: py(mediana), color: 'currentColor', dash: '7 5' }]
  return (
    <svg viewBox={`0 0 360 ${inclinar ? 262 : 220}`} role="img" aria-label={`Gráfico de barras de los vasos vendidos. ${filas.map((f) => `${f.nombre}: ${f.valor}`).join(', ')}`} className="w-full overflow-visible" fill="currentColor" fontSize="13" fontWeight="700">
      {filas.map((f, i) => (
        <g key={i}>
          <rect x={px(i)} y={py(tope)} width={ancho - 8} height="170" fill="var(--card)" fillOpacity="0.5" />
          <rect x={px(i)} y={py(valores[i])} width={ancho - 8} height={196 - py(valores[i])} />
          <text x={px(i) + ancho / 2 - 4} y="18" textAnchor="middle">{num(valores[i], 1)}</text>
          <text transform={inclinar ? `translate(${px(i) + ancho / 2} 212) rotate(-45)` : `translate(${px(i) + ancho / 2 - 4} 214)`} textAnchor={inclinar ? 'end' : 'middle'}>{f.nombre}</text>
        </g>
      ))}
      {Array.from({ length: 21 }, (_, i) => <line key={i} x1="24" x2="344" y1={196 - (170 * (i + 1)) / 22} y2={196 - (170 * (i + 1)) / 22} stroke="var(--portada)" strokeWidth="1.6" />)}
      {lineas.map((l) => <line key={l.color} x1="12" x2="348" y1={l.y} y2={l.y} stroke="var(--portada)" strokeWidth="7" />)}
      {lineas.map((l) => <line key={l.color} x1="12" x2="348" y1={l.y} y2={l.y} stroke={l.color} strokeWidth="3" strokeDasharray={l.dash} />)}
    </svg>
  )
}

export const tablas = simulador<{ filas: Fila[]; respuesta: string }>({
  id: 'tablas',
  desempeno: 'C4.2',
  titulo: 'Tabla de datos',
  guia: [
    'Edita una casilla, agrega una fila o borra otra: las medidas y el gráfico se recalculan.',
    'Sube mucho un solo dato. ¿Cuál cambia más: la media o la mediana?',
    'Una casilla vacía no se cuenta como cero: es un dato que falta.',
  ],
  inicial: {
    filas: [{ nombre: 'Lun', valor: '12' }, { nombre: 'Mar', valor: '18' }, { nombre: 'Mié', valor: '15' }, { nombre: 'Jue', valor: '18' }, { nombre: 'Vie', valor: '27' }],
    respuesta: '',
  },
  Vista: ({ estado: { filas, respuesta }, cambiar }) => {
    const m = medirDatos(filas)
    const editar = (i: number, c: Partial<Fila>) => cambiar({ filas: filas.map((f, j) => (j === i ? { ...f, ...c } : f)) })
    const validas = filas.filter((f) => f.valor.trim() !== '' && Number(f.valor) >= 0 && Number(f.valor) <= 1000)
    return (
      <Mesa
        dibujo={m && <Telar filas={validas} media={m.media} mediana={m.mediana} />}
        resultado={m
          ? <Titular frase="Línea continua: media. Línea por tramos: mediana.">Media: {num(m.media, 2)}</Titular>
          : <Titular frase="Escribe al menos un dato para ver el gráfico.">Faltan datos</Titular>}
      >
        <table className="w-full">
          <thead><tr className="text-left"><th scope="col" className="pb-1 text-[1.05rem] font-bold">Día</th><th scope="col" className="pb-1 text-[1.05rem] font-bold">Vasos</th><td /></tr></thead>
          <tbody>
            {filas.map((f, i) => (
              <tr key={i}>
                <td className="py-1 pr-2"><Input aria-label={`Nombre de la fila ${i + 1}`} value={f.nombre} maxLength={10} onChange={(e) => editar(i, { nombre: e.target.value })} /></td>
                <td className="py-1 pr-2">
                  <Input
                    type="number" min={0} max={1000} step="any" aria-label={`Vasos de ${f.nombre || `la fila ${i + 1}`}`} value={f.valor} className="tabular-nums"
                    aria-invalid={f.valor !== '' && !(Number(f.valor) >= 0 && Number(f.valor) <= 1000)} onChange={(e) => editar(i, { valor: e.target.value })}
                  />
                </td>
                <td className="w-11">
                  <Button variant="ghost" size="icon" aria-label={`Quitar ${f.nombre || `la fila ${i + 1}`}`} disabled={filas.length <= 3} onClick={() => cambiar({ filas: filas.filter((_, j) => j !== i) })}><Trash2 /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Button variant="outline" className="justify-self-start" disabled={filas.length >= 8} onClick={() => cambiar({ filas: [...filas, { nombre: `Día ${filas.length + 1}`, valor: '' }] })}>
          <Plus /> Agregar fila
        </Button>
        <Campo etiqueta="Tu respuesta en kg (actividad 3)" valor={respuesta} alCambiar={(r) => cambiar({ respuesta: r })} />
        {m && (
          <>
            <Lecturas>
              <Lectura etiqueta="Media">{num(m.media, 2)}</Lectura>
              <Lectura etiqueta="Mediana">{num(m.mediana, 2)}</Lectura>
              <Lectura etiqueta="Moda">{m.moda.length ? m.moda.map((v) => num(v, 2)).join(' y ') : 'No hay'}</Lectura>
              <Lectura etiqueta="Rango">{num(m.rango, 2)}</Lectura>
            </Lecturas>
            <p>Datos ordenados: {m.datos.map((v) => num(v, 2)).join(', ')}.</p>
          </>
        )}
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Cambia los datos para que la media sea exactamente 20 vasos.',
      cumple: (e) => Math.abs((medirDatos(e.filas)?.media ?? 0) - 20) < 1e-9,
      ayuda: 'La suma de los datos debe ser 20 por la cantidad de días. ¿Cuánto falta para llegar a esa suma?',
      ejemplo: { filas: [{ nombre: 'Lun', valor: '12' }, { nombre: 'Mar', valor: '18' }, { nombre: 'Mié', valor: '15' }, { nombre: 'Jue', valor: '18' }, { nombre: 'Vie', valor: '37' }] },
    },
    {
      texto: 'Un día hubo un concierto y se vendió muchísimo. Logra que la media supere a la mediana por 5 vasos o más.',
      cumple: (e) => {
        const m = medirDatos(e.filas)
        return m !== null && m.media - m.mediana >= 5
      },
      ayuda: 'Sube bastante el dato más alto: la mediana casi no se mueve porque solo importa la posición central.',
      ejemplo: { filas: [{ nombre: 'Lun', valor: '12' }, { nombre: 'Mar', valor: '18' }, { nombre: 'Mié', valor: '15' }, { nombre: 'Jue', valor: '18' }, { nombre: 'Vie', valor: '67' }] },
    },
    {
      texto: 'Otro puesto vendió 14, 20, 16 y 18 kg de papa de lunes a jueves. ¿Cuántos kilogramos debe vender el viernes para que la media de los cinco días sea 20 kg?',
      cumple: (e) => cerca(e.respuesta, 32),
      ayuda: 'Halla cuánto deben sumar los cinco días y resta lo que ya se vendió.',
      ejemplo: { respuesta: '32' },
    },
  ],
})

// --- Gráfico de líneas ----------------------------------------------------------------------------------------------

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun']
const TRAMOS = MESES.slice(1).map((m, i) => `${MESES[i]}–\u2060${m}`) // U+2060: «Mar–Abr» no se parte entre dos líneas
const cambios = (v: number[]) => v.slice(1).map((y, i) => y - v[i])

/** Tramos con el mayor aumento; vacío si nunca sube. */
export function mayorAumento(v: number[]) {
  const c = cambios(v)
  const maximo = Math.max(...c)
  return { maximo, tramos: maximo > 0 ? c.flatMap((x, i) => (x === maximo ? [i] : [])) : [] }
}

const SERIES = { a: { nombre: 'Rosa', color: 'var(--c4)', dash: undefined }, b: { nombre: 'Luis', color: 'var(--c1)', dash: '8 5' } } as const
type Clave = keyof typeof SERIES

export const lineas = simulador<{ a: number[]; b: number[]; activa: Clave; mes: number; respuesta: string }>({
  id: 'lineas',
  desempeno: 'C4.4',
  titulo: 'Gráfico de líneas',
  guia: [
    'Elige de quién son los puntos que moverás. Arrástralos, usa las flechas arriba y abajo o el deslizador del mes.',
    'Cuanto más empinado es un tramo, mayor es el cambio. Si baja, el cambio es negativo.',
    'Compara las dos líneas: ¿en qué meses una está por encima de la otra?',
  ],
  inicial: { a: [40, 55, 45, 60, 50, 70], b: [60, 50, 55, 45, 65, 50], activa: 'a', mes: 0, respuesta: '' },
  Vista: ({ estado: e, cambiar }) => {
    const activa = e[e.activa]
    const nombre = SERIES[e.activa].nombre
    const enMes = `en ${MESES[e.mes].toLowerCase()}.`
    const mover = (mes: number, valor: number) => cambiar({ mes, [e.activa]: activa.map((v, j) => (j === mes ? valor : v)) })
    const dondeSube = (v: number[]) => {
      const m = mayorAumento(v)
      return m.tramos.length ? `+S/ ${m.maximo}, ${new Intl.ListFormat('es').format(m.tramos.map((i) => TRAMOS[i]))}` : 'Nunca sube'
    }
    return (
      <Mesa
        dibujo={
          // Los círculos del lienzo se ocultan: Luis conserva sus cuadrados y el marco señala el punto elegido.
          <div
            className="w-full [&_[role=slider]>circle:not(:first-child)]:opacity-0! [&>svg]:text-[12.5px] [&>svg]:font-bold"
            onFocus={(ev) => {
              const mes = [...ev.currentTarget.querySelectorAll('[role=slider]')].indexOf(ev.target)
              if (mes >= 0 && mes !== e.mes) cambiar({ mes })
            }}
          >
            <Lienzo
              ancho={6} alto={100} kx={50} ky={2.1} rejillaY={20} paso={5} soloY puntos={activa.map((y, i): Punto => [i + 0.5, y])}
              nombres={MESES.map((m) => `Ventas de ${nombre} en ${m}, en soles`)} descripcion="Gráfico de líneas de las ventas mensuales con puntos movibles"
              alMover={(i, [, y]) => mover(i, y)}
            >
              {(px, py) => (
                <>
                  <rect x={px(0)} y={py(100)} width={px(6) - px(0)} height={py(0) - py(100)} fill="var(--card)" />
                  {[0, 20, 40, 60, 80, 100].map((y) => <line key={y} x1={px(0)} x2={px(6)} y1={py(y)} y2={py(y)} stroke="var(--rejilla)" />)}
                  {MESES.map((m, i) => <text key={m} x={px(i + 0.5)} y={py(0) + 20} textAnchor="middle">{m}</text>)}
                  {(Object.keys(SERIES) as Clave[]).map((k) => (
                    <g key={k} stroke={SERIES[k].color} fill={SERIES[k].color}>
                      <polyline points={e[k].map((y, i) => `${px(i + 0.5)},${py(y)}`).join(' ')} fill="none" strokeWidth="3.5" strokeDasharray={SERIES[k].dash} strokeLinejoin="round" />
                      {e[k].map((y, i) => (k === 'a'
                        ? <circle key={i} cx={px(i + 0.5)} cy={py(y)} r="6.5" stroke="none" />
                        : <rect key={i} x={px(i + 0.5) - 6} y={py(y) - 6} width="12" height="12" stroke="none" />))}
                    </g>
                  ))}
                  <rect x={px(e.mes + 0.5) - 12} y={py(activa[e.mes]) - 12} width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" />
                </>
              )}
            </Lienzo>
          </div>
        }
        resultado={<Titular frase="Círculos y línea continua: Rosa. Cuadrados y tramos: Luis.">{nombre} {enMes}: S/ {activa[e.mes]}</Titular>}
      >
        <Opciones etiqueta="Puntos que mueves" valor={e.activa} opciones={[{ valor: 'a', texto: 'Ventas de Rosa' }, { valor: 'b', texto: 'Ventas de Luis' }]} alCambiar={(v) => cambiar({ activa: v as Clave })} />
        <Opciones etiqueta="Mes" valor={e.mes} opciones={MESES.map((texto, valor) => ({ valor, texto }))} alCambiar={(mes) => cambiar({ mes })} />
        <Deslizador etiqueta={`Ventas de ${nombre} ${enMes}`} valor={activa[e.mes]} min={0} max={100} paso={5} mostrar={`S/ ${activa[e.mes]}`} alCambiar={(v) => mover(e.mes, v)} />
        <Campo etiqueta="Tu respuesta en % (actividad 3)" valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
        <Lecturas>
          <Lectura etiqueta="Mayor aumento de Rosa">{dondeSube(e.a)}</Lectura>
          <Lectura etiqueta="Mayor aumento de Luis">{dondeSube(e.b)}</Lectura>
          <Lectura etiqueta="Total de Rosa">S/ {num(suma(e.a), 0)}</Lectura>
          <Lectura etiqueta="Total de Luis">S/ {num(suma(e.b), 0)}</Lectura>
        </Lecturas>
        <div className="overflow-x-auto [&>table]:w-full">
          <Tabla titulo="Cambio de un mes al siguiente (S/)" columnas={['Tramo', 'Rosa', 'Luis']} filas={TRAMOS.map((t, i) => [t, conSigno(cambios(e.a)[i]), conSigno(cambios(e.b)[i])])} />
        </div>
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Haz que las ventas de Rosa suban todos los meses, sin ninguna bajada ni empate.',
      cumple: (e) => cambios(e.a).every((c) => c > 0),
      ayuda: 'Cada punto debe quedar más arriba que el anterior. En la tabla, todos los cambios de Rosa deben ser positivos.',
      ejemplo: { a: [20, 30, 40, 50, 60, 70] },
    },
    {
      texto: 'Haz que el mayor aumento de Luis ocurra solo entre marzo y abril, y que en junio Rosa y Luis vendan lo mismo.',
      cumple: (e) => mayorAumento(e.b).tramos.join() === '2' && e.a[5] === e.b[5],
      ayuda: 'El tramo Mar–Abr de Luis debe ser el más empinado hacia arriba, y las dos líneas deben juntarse en junio.',
      ejemplo: { b: [60, 50, 40, 65, 60, 70] },
    },
    {
      texto: 'En otro puesto, las ventas pasaron de S/ 250 en mayo a S/ 300 en junio. ¿En qué porcentaje aumentaron?',
      cumple: (e) => cerca(e.respuesta, 20, 0.05),
      ayuda: 'Halla cuántos soles aumentó y compáralos con las ventas de mayo, que son el 100 %.',
      ejemplo: { respuesta: '20' },
    },
  ],
})
