import { Dices, Eraser, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { num, plural, porc } from '@/lib/formato'
import { cn } from '@/lib/utils'
import { Barras } from '@/visuales/cartesianos'
import { Ruleta, Tabla } from '@/visuales/objetos'
import { Campo, cerca } from './c3-comun'
import { Dato, Deslizador, Mesa, Opciones } from './controles'
import { simulador } from './tipos'

const MAXIMO = 2000
const suma = (v: number[]) => v.reduce((a, b) => a + b, 0)
const razon = (a: number, b: number) => (b ? a / b : 0)
const alAzar = (n: number) => Math.floor(Math.random() * n)

function Repetir({ nombre, hechos, alRepetir, alBorrar }: { nombre: string; hechos: number; alRepetir: (veces: number) => void; alBorrar: () => void }) {
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        {[1, 10, 100].map((n) => (
          <Button key={n} size="lg" variant={n === 1 ? 'default' : 'outline'} disabled={hechos >= MAXIMO} onClick={() => alRepetir(Math.min(n, MAXIMO - hechos))}>
            {n === 1 ? <RefreshCw /> : null}{nombre} {n}
          </Button>
        ))}
        <Button size="lg" variant="ghost" disabled={!hechos} onClick={alBorrar}><Eraser /> Borrar resultados</Button>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {hechos >= MAXIMO ? `Llegaste al máximo de ${num(MAXIMO, 0)} repeticiones.` : `Repeticiones: ${num(hechos, 0)}`}
      </p>
    </div>
  )
}

// --- Ruleta ---------------------------------------------------------------------------------------------------------

const COLORES = [['roja', 'Rojo'], ['azul', 'Azul'], ['amarilla', 'Amarillo'], ['verde', 'Verde']] as const

interface EstadoRuleta { sectores: number[]; conteos: number[]; giro: number; ultimo: number | null; respuesta: string }

export const ruleta = simulador<EstadoRuleta>({
  id: 'ruleta',
  desempeno: 'C4.1',
  titulo: 'Ruleta',
  descripcion: 'Diseña una ruleta, gírala muchas veces y compara lo que esperabas con lo que salió.',
  guia: [
    'La probabilidad teórica es la cantidad de sectores de un color entre el total de sectores.',
    'La frecuencia experimental es la cantidad de veces que salió ese color entre el total de giros.',
    'Con pocos giros pueden ser muy distintas. ¿Qué pasa con 10, 100 y 500 giros?',
  ],
  inicial: { sectores: [1, 1, 1, 1], conteos: [0, 0, 0, 0], giro: 0, ultimo: null, respuesta: '' },
  Vista: ({ estado: e, cambiar }) => {
    const [total, giros] = [suma(e.sectores), suma(e.conteos)]
    const girar = (veces: number) => cambiar((s) => {
      const conteos = [...s.conteos]
      const paso = 360 / total
      let [sector, color] = [0, 0]
      for (let i = 0; i < veces; i++) {
        sector = alAzar(total)
        color = 0
        for (let resto = sector; resto >= s.sectores[color]; color++) resto -= s.sectores[color]
        conteos[color]++
      }
      // Gira en sentido horario hasta que el último sector sorteado quede bajo la flecha.
      const giro = (Math.ceil(s.giro / 360) + 3) * 360 - paso * (sector + 0.2 + Math.random() * 0.6)
      return { conteos, giro, ultimo: color }
    })
    return (
      <Mesa
        dibujo={
          <div className="grid w-full gap-3">
            <div role="img" aria-label={`Ruleta con ${COLORES.map(([, t], i) => `${e.sectores[i]} sectores de color ${t.toLowerCase()}`).join(', ')}`}>
              <Ruleta giro={e.giro} sectores={COLORES.map(([color, texto], i) => ({ color, texto: texto.slice(0, 2), n: e.sectores[i] }))} />
            </div>
            <p className="text-center text-sm" aria-live="polite">{e.ultimo === null ? 'Aún no has girado la ruleta.' : `Último resultado: ${COLORES[e.ultimo][1]}`}</p>
            <Barras
              titulo="Teórica y experimental (%)" x={COLORES.map(([, t]) => t)}
              series={[
                { nombre: 'Teórica', valores: e.sectores.map((n) => (100 * n) / total) },
                ...(giros ? [{ nombre: 'Experimental', valores: e.conteos.map((n) => (100 * n) / giros) }] : []),
              ]}
            />
          </div>
        }
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {COLORES.map(([, texto], i) => (
            <Deslizador
              key={texto} etiqueta={`Sectores: ${texto.toLowerCase()}`} valor={e.sectores[i]} min={0} max={6}
              alCambiar={(n) => {
                const sectores = e.sectores.map((v, j) => (j === i ? n : v))
                if (suma(sectores)) cambiar({ sectores, conteos: [0, 0, 0, 0], ultimo: null })
              }}
            />
          ))}
        </div>
        <Repetir nombre="Girar" hechos={giros} alRepetir={girar} alBorrar={() => cambiar({ conteos: [0, 0, 0, 0], ultimo: null })} />
        <div className="overflow-x-auto">
          <Tabla
            columnas={['Color', 'Teórica', 'Experimental']}
            filas={COLORES.map(([, texto], i) => [texto, `${e.sectores[i]}/${total} = ${porc((100 * e.sectores[i]) / total, 1)}`, giros ? `${e.conteos[i]}/${giros} = ${porc((100 * e.conteos[i]) / giros, 1)}` : '—'])}
          />
        </div>
        <Campo etiqueta="Tu respuesta, decimal o fracción (actividad 3)" valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Para la kermés del colegio, diseña una ruleta de 8 sectores en la que la probabilidad de rojo sea 1/4.',
      cumple: (e) => suma(e.sectores) === 8 && e.sectores[0] === 2,
      ayuda: 'Un cuarto de 8 sectores deben ser rojos. Reparte los demás entre los otros colores hasta completar 8.',
      ejemplo: { sectores: [2, 2, 2, 2] },
    },
    {
      texto: 'Gira la ruleta al menos 200 veces hasta que la frecuencia de rojo difiera menos de 5 puntos porcentuales de la teórica.',
      cumple: (e) => suma(e.conteos) >= 200 && e.sectores[0] > 0 && Math.abs(razon(e.conteos[0], suma(e.conteos)) - e.sectores[0] / suma(e.sectores)) < 0.05,
      ayuda: 'Completa 200 giros y compara las dos columnas de rojo. Si aún están lejos, sigue girando: con más repeticiones se acercan.',
      ejemplo: { conteos: [52, 47, 50, 51] },
    },
    {
      texto: 'En la feria de Huancayo hay una ruleta de 20 sectores iguales: 3 rojos, 5 azules y los demás amarillos. ¿Cuál es la probabilidad de amarillo?',
      cumple: (e) => cerca(e.respuesta, 0.6),
      ayuda: 'Primero halla cuántos sectores son amarillos y luego divide entre el total de sectores.',
      ejemplo: { respuesta: '12/20' },
    },
  ],
})

// --- Frecuencia acumulada, compartida por monedas y dados -----------------------------------------------------------

interface Suceso { nombre: string; teorica: number; ocurre: (resultado: number) => boolean }
const TRAZOS = [{ color: 'var(--serie-pos)', dash: undefined }, { color: 'var(--serie-actual)', dash: '7 4' }]

/** Cómo se acerca la frecuencia relativa a la probabilidad teórica al repetir el experimento. */
function Convergencia({ secuencia, sucesos }: { secuencia: number[]; sucesos: Suceso[] }) {
  const n = secuencia.length
  const px = (i: number) => 40 + (300 * i) / Math.max(1, n)
  const py = (v: number) => 14 + 140 * (1 - v)
  const salto = Math.max(1, Math.floor(n / 120))
  const resumen = sucesos.map((s) => `${s.nombre}: teórica ${porc(100 * s.teorica, 1)}${n ? `, experimental ${porc((100 * secuencia.filter(s.ocurre).length) / n, 1)}` : ''}`).join('. ')
  return (
    <figure className="grid w-full gap-1">
      <svg viewBox="0 0 356 182" role="img" aria-label={`Frecuencia relativa acumulada en ${n} repeticiones. ${resumen}`} className="w-full" fill="currentColor" fontSize="10.5">
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1="40" x2="340" y1={py(v)} y2={py(v)} stroke="var(--rejilla)" />
            <text x="35" y={py(v) + 3.5} textAnchor="end">{v * 100} %</text>
          </g>
        ))}
        <text x="40" y="172">0</text>
        <text x="340" y="172" textAnchor="end">{num(n, 0)} repeticiones</text>
        {sucesos.map((s, k) => {
          let favorables = 0
          const puntos = secuencia.flatMap((r, i) => {
            if (s.ocurre(r)) favorables++
            return i % salto === 0 || i === n - 1 ? [`${px(i + 1)},${py(favorables / (i + 1))}`] : []
          })
          return (
            <g key={s.nombre}>
              <line x1="40" x2="340" y1={py(s.teorica)} y2={py(s.teorica)} stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 4" strokeOpacity="0.8" />
              <polyline points={puntos.join(' ')} fill="none" stroke={TRAZOS[k].color} strokeWidth="2" strokeDasharray={TRAZOS[k].dash} />
            </g>
          )
        })}
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
        {sucesos.map((s, k) => (
          <span key={s.nombre} className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 24 4" className="h-1 w-6" aria-hidden><line x2="24" y1="2" y2="2" stroke={TRAZOS[k].color} strokeWidth="3" strokeDasharray={TRAZOS[k].dash} /></svg>{s.nombre}
          </span>
        ))}
        <span className="text-muted-foreground">Línea punteada: probabilidad teórica</span>
      </figcaption>
    </figure>
  )
}

const repetir = (casos: number, veces: number) => (e: { secuencia: number[] }) => ({ secuencia: [...e.secuencia, ...Array.from({ length: veces }, () => alAzar(casos))] })

// --- Monedas --------------------------------------------------------------------------------------------------------

/** Cada resultado es un número cuyos bits son las monedas: 1 es cara. */
const caras = (resultado: number) => resultado.toString(2).replace(/0/g, '').length
const leerMonedas = (resultado: number, monedas: number) => resultado.toString(2).padStart(monedas, '0').replace(/1/g, 'C').replace(/0/g, 'S')
const teoricaMonedas = (monedas: number, k: number) => Array.from({ length: 2 ** monedas }, (_, i) => i).filter((i) => caras(i) === k).length / 2 ** monedas

export const monedas = simulador<{ monedas: number; caras: number; secuencia: number[]; respuesta: string }>({
  id: 'monedas',
  desempeno: 'C4.3',
  titulo: 'Lanzamiento de monedas',
  descripcion: 'Lanza monedas, elige un suceso y observa cómo su frecuencia se estabiliza.',
  guia: [
    'C es cara y S es sello. Los casos posibles se muestran completos: cuenta los favorables.',
    'La línea empieza a saltos y se calma al repetir. ¿A qué valor se acerca?',
    'Cada lanzamiento es independiente: la moneda no recuerda lo que salió antes.',
  ],
  inicial: { monedas: 1, caras: 1, secuencia: [], respuesta: '' },
  Vista: ({ estado: e, cambiar }) => {
    const casos = Array.from({ length: 2 ** e.monedas }, (_, i) => i)
    const ocurre = (r: number) => caras(r) === e.caras
    const favorables = casos.filter(ocurre).length
    const [n, veces] = [e.secuencia.length, e.secuencia.filter(ocurre).length]
        return (
      <Mesa
        dibujo={
          <div className="grid w-full gap-4">
            <div className="flex min-h-16 items-center justify-center gap-3" aria-live="polite">
              {n
                ? [...leerMonedas(e.secuencia[n - 1], e.monedas)].map((m, i) => (
                  <span key={i} className="grid size-16 place-items-center rounded-full border-4 border-aviso bg-aviso-suave font-heading text-sm font-medium text-aviso">{m === 'C' ? 'Cara' : 'Sello'}</span>
                ))
                : <p className="text-sm text-muted-foreground">Lanza las monedas para empezar.</p>}
            </div>
            <Convergencia secuencia={e.secuencia} sucesos={[{ nombre: `Exactamente ${plural(e.caras, 'cara')}`, teorica: favorables / casos.length, ocurre }]} />
          </div>
        }
      >
        <Opciones
          etiqueta="Monedas que lanzas a la vez" valor={e.monedas} opciones={[1, 2, 3].map((valor) => ({ valor, texto: plural(valor, 'moneda') }))}
          alCambiar={(m) => cambiar({ monedas: m, caras: Math.min(e.caras, m), secuencia: [] })}
        />
        <Opciones
          etiqueta="Suceso: cantidad exacta de caras" valor={e.caras} opciones={Array.from({ length: e.monedas + 1 }, (_, valor) => ({ valor, texto: plural(valor, 'cara') }))}
          alCambiar={(c) => cambiar({ caras: c })}
        />
        <Repetir nombre="Lanzar" hechos={n} alRepetir={(v) => cambiar((s) => repetir(2 ** s.monedas, v)(s))} alBorrar={() => cambiar({ secuencia: [] })} />
        <div className="grid gap-1.5">
          <p className="text-sm">Casos posibles ({casos.length}); con ✓, los favorables:</p>
          <ul className="flex flex-wrap gap-1.5">
            {casos.map((c) => (
              <li key={c} className={cn('rounded-md border px-2 py-1 font-heading text-sm', ocurre(c) && 'border-primary bg-accent font-medium text-accent-foreground')}>
                {leerMonedas(c, e.monedas)}{ocurre(c) && ' ✓'}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Dato etiqueta="Probabilidad teórica">{favorables}/{casos.length} = {porc((100 * favorables) / casos.length, 1)}</Dato>
          <Dato etiqueta="Frecuencia experimental">{n ? `${veces}/${n} = ${porc((100 * veces) / n, 1)}` : '—'}</Dato>
        </div>
        <Campo etiqueta="Tu respuesta, decimal o fracción (actividad 3)" valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Se sortea con una moneda quién inicia el partido. Lánzala al menos 100 veces hasta que la frecuencia de cara difiera menos de 5 puntos porcentuales de 50 %.',
      cumple: (e) => e.monedas === 1 && e.secuencia.length >= 100 && Math.abs(razon(suma(e.secuencia), e.secuencia.length) - 0.5) < 0.05,
      ayuda: 'Usa una sola moneda y repite 100 veces. Si la frecuencia aún está lejos de 50 %, sigue lanzando.',
      ejemplo: { secuencia: Array.from({ length: 100 }, (_, i) => i % 2) },
    },
    {
      texto: 'Con dos monedas, ¿qué cantidad de caras es la más probable? Elígela como suceso y haz al menos 50 lanzamientos para comprobarlo.',
      cumple: (e) => e.monedas === 2 && e.secuencia.length >= 50 && [0, 1, 2].every((k) => k === e.caras || teoricaMonedas(2, k) < teoricaMonedas(2, e.caras)),
      ayuda: 'Cuenta los casos con ✓ para 0, 1 y 2 caras. CS y SC son casos distintos.',
      ejemplo: { monedas: 2, caras: 1, secuencia: Array.from({ length: 50 }, (_, i) => i % 4) },
    },
    {
      texto: 'Si lanzas 4 monedas a la vez, ¿cuál es la probabilidad de que las cuatro salgan cara?',
      cumple: (e) => cerca(e.respuesta, 1 / 16),
      ayuda: 'Mira cómo crece la cantidad de casos posibles con 1, 2 y 3 monedas: cada moneda la duplica. Solo un caso tiene todas caras.',
      ejemplo: { respuesta: '1/16' },
    },
  ],
})

// --- Dados ----------------------------------------------------------------------------------------------------------

const SUCESOS: Record<string, { texto: string; dados: number; ocurre: (d: number[]) => boolean }> = {
  par: { texto: 'Número par', dados: 1, ocurre: ([x]) => x % 2 === 0 },
  mayor4: { texto: 'Mayor que 4', dados: 1, ocurre: ([x]) => x > 4 },
  primo: { texto: 'Número primo', dados: 1, ocurre: ([x]) => [2, 3, 5].includes(x) },
  seis: { texto: 'Sale 6', dados: 1, ocurre: ([x]) => x === 6 },
  suma7: { texto: 'La suma es 7', dados: 2, ocurre: (d) => suma(d) === 7 },
  suma10: { texto: 'La suma es 10', dados: 2, ocurre: (d) => suma(d) === 10 },
  sumapar: { texto: 'La suma es par', dados: 2, ocurre: (d) => suma(d) % 2 === 0 },
  dobles: { texto: 'Salen dobles', dados: 2, ocurre: ([x, y]) => x === y },
  unseis: { texto: 'Al menos un 6', dados: 2, ocurre: (d) => d.includes(6) },
}
const SEIS = [1, 2, 3, 4, 5, 6]
const leerDados = (r: number, dados: number) => (dados === 1 ? [r + 1] : [Math.floor(r / 6) + 1, (r % 6) + 1])
const ocurreEn = (id: string, dados: number) => (r: number) => SUCESOS[id].ocurre(leerDados(r, dados))
/** Probabilidad por conteo directo del espacio muestral. */
export function contar(id: string, dados: number) {
  const casos = Array.from({ length: 6 ** dados }, (_, i) => i)
  const favorables = casos.filter(ocurreEn(id, dados)).length
  return { favorables, casos: casos.length, p: favorables / casos.length }
}

export const dados = simulador<{ dados: number; a: string; b: string; secuencia: number[]; respuesta: string }>({
  id: 'dados',
  desempeno: 'C4.5',
  titulo: 'Dados y sucesos',
  descripcion: 'Elige dos sucesos, cuenta sus casos favorables y comprueba cuál ocurre más.',
  guia: [
    'La tabla muestra todos los casos posibles. A y B marcan los casos favorables de cada suceso.',
    'Con dos dados, el primero va en las filas y el segundo en las columnas: (2, 5) y (5, 2) son casos distintos.',
    'Compara primero contando y después lanza para comprobar.',
  ],
  inicial: { dados: 1, a: 'par', b: 'mayor4', secuencia: [], respuesta: '' },
  Vista: ({ estado: e, cambiar }) => {
    const n = e.secuencia.length
    const elegibles = Object.entries(SUCESOS).filter(([, s]) => s.dados === e.dados).map(([valor, s]) => ({ valor, texto: s.texto }))
    const marca = (r: number) => `${ocurreEn(e.a, e.dados)(r) ? 'A' : ''}${ocurreEn(e.b, e.dados)(r) ? 'B' : ''}`
    const celda = (r: number) => (
      <td key={r} className={cn('h-9 w-11 border text-center font-heading text-xs', marca(r) && 'bg-accent font-semibold text-accent-foreground')}>{marca(r) || '·'}</td>
    )
    const dato = (id: string) => {
      const c = contar(id, e.dados)
      const veces = e.secuencia.filter(ocurreEn(id, e.dados)).length
      return (
        <>
          {c.favorables}/{c.casos} = {porc(100 * c.p, 1)}
          <span className="block text-xs font-normal text-muted-foreground">{n ? `Salió ${veces} de ${n}: ${porc((100 * veces) / n, 1)}` : 'Aún sin lanzamientos'}</span>
        </>
      )
    }
    return (
      <Mesa
        dibujo={
          <div className="grid w-full gap-4">
            <p className="flex items-center justify-center gap-2 font-heading text-lg" aria-live="polite">
              <Dices className="size-6 text-primary" aria-hidden />
              {n ? `Salió ${leerDados(e.secuencia[n - 1], e.dados).join(' y ')}` : 'Lanza los dados para empezar'}
            </p>
            <div className="overflow-x-auto">
              <table className="mx-auto border-collapse text-sm">
                <caption className="pb-1 text-xs text-muted-foreground">Casos posibles: {6 ** e.dados}</caption>
                <thead>
                  <tr>{e.dados === 2 && <td />}{SEIS.map((x) => <th key={x} scope="col" className="h-8 w-11 font-medium">{x}</th>)}</tr>
                </thead>
                <tbody>
                  {e.dados === 1
                    ? <tr>{SEIS.map((x) => celda(x - 1))}</tr>
                    : SEIS.map((x) => <tr key={x}><th scope="row" className="w-8 font-medium">{x}</th>{SEIS.map((y) => celda((x - 1) * 6 + y - 1))}</tr>)}
                </tbody>
              </table>
            </div>
            <Convergencia secuencia={e.secuencia} sucesos={(['a', 'b'] as const).map((s) => ({ nombre: `${s.toUpperCase()}: ${SUCESOS[e[s]].texto}`, teorica: contar(e[s], e.dados).p, ocurre: ocurreEn(e[s], e.dados) }))} />
          </div>
        }
      >
        <Opciones
          etiqueta="Dados que lanzas a la vez" valor={e.dados} opciones={[{ valor: 1, texto: '1 dado' }, { valor: 2, texto: '2 dados' }]}
          alCambiar={(d) => cambiar({ dados: d, secuencia: [], ...(d === 1 ? { a: 'par', b: 'mayor4' } : { a: 'sumapar', b: 'suma10' }) })}
        />
        <Opciones etiqueta="Suceso A" valor={e.a} opciones={elegibles} alCambiar={(a) => cambiar({ a })} />
        <Opciones etiqueta="Suceso B" valor={e.b} opciones={elegibles} alCambiar={(b) => cambiar({ b })} />
        <Repetir nombre="Lanzar" hechos={n} alRepetir={(v) => cambiar((s) => repetir(6 ** s.dados, v)(s))} alBorrar={() => cambiar({ secuencia: [] })} />
        <div className="grid grid-cols-2 gap-2">
          <Dato etiqueta="Probabilidad de A">{dato(e.a)}</Dato>
          <Dato etiqueta="Probabilidad de B">{dato(e.b)}</Dato>
        </div>
        <Campo etiqueta="Tu respuesta, decimal o fracción (actividad 3)" valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Con un dado, elige dos sucesos distintos que sean igual de probables.',
      cumple: (e) => e.dados === 1 && e.a !== e.b && contar(e.a, 1).favorables === contar(e.b, 1).favorables,
      ayuda: 'Cuenta cuántas casillas tienen A y cuántas tienen B: deben ser la misma cantidad, aunque no sean las mismas casillas.',
      ejemplo: { b: 'primo' },
    },
    {
      texto: 'Con dos dados, pon «La suma es 7» como A y como B un suceso menos probable. Lanza al menos 100 veces y comprueba que A salga más que B.',
      cumple: (e) => e.dados === 2 && e.a === 'suma7' && contar(e.b, 2).p < contar('suma7', 2).p && e.secuencia.length >= 100
        && e.secuencia.filter(ocurreEn(e.a, 2)).length > e.secuencia.filter(ocurreEn(e.b, 2)).length,
      ayuda: 'La suma 7 tiene 6 casos favorables de 36. Busca un suceso con menos casos y sigue lanzando si todavía no se nota la diferencia.',
      ejemplo: { dados: 2, a: 'suma7', b: 'suma10', secuencia: Array.from({ length: 108 }, (_, i) => i % 36) },
    },
    {
      texto: 'En un juego de mesa se lanzan dos dados de 8 caras. ¿Cuál es la probabilidad de sacar dobles?',
      cumple: (e) => cerca(e.respuesta, 1 / 8),
      ayuda: 'Imagina la tabla con 8 filas y 8 columnas: ¿cuántas casillas tiene en total y cuántas están en la diagonal de los dobles?',
      ejemplo: { respuesta: '8/64' },
    },
  ],
})
