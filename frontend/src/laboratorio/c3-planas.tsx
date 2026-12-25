import { num } from '@/lib/formato'
import { Campo } from './c1-campo'
import { Lienzo, MoverVertice, cerca, type Punto } from './c3-comun'
import { Lectura, Lecturas, Mesa, Opciones, Titular } from './controles'
import { simulador } from './tipos'

interface Estado { vertices: Punto[]; elegido: number; respuesta: string }

const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F']
const GRADO = 180 / Math.PI
const resta = (p: Punto, q: Punto): Punto => [p[0] - q[0], p[1] - q[1]]
const cruz = (u: Punto, v: Punto) => u[0] * v[1] - u[1] * v[0]
const largo = (u: Punto) => Math.hypot(u[0], u[1])
/** Dos longitudes son iguales si lo son con el decimal que se muestra. */
const iguales = (a: number, b: number) => a.toFixed(1) === b.toFixed(1)
const porLados = ([a, b, c]: number[]) => {
  const pares = [iguales(a, b), iguales(b, c), iguales(a, c)].filter(Boolean).length
  return pares === 3 ? 'equilátero' : pares ? 'isósceles' : 'escaleno'
}

/** Los segmentos se tocan o se cruzan. */
function seCortan(a: Punto, b: Punto, c: Punto, d: Punto) {
  const lado = (p: Punto, q: Punto, r: Punto) => Math.sign(cruz(resta(q, p), resta(r, p)))
  const dentro = (p: Punto, q: Punto, r: Punto) =>
    lado(p, q, r) === 0 && Math.min(p[0], q[0]) <= r[0] && r[0] <= Math.max(p[0], q[0]) && Math.min(p[1], q[1]) <= r[1] && r[1] <= Math.max(p[1], q[1])
  return (lado(a, b, c) * lado(a, b, d) < 0 && lado(c, d, a) * lado(c, d, b) < 0) || dentro(a, b, c) || dentro(a, b, d) || dentro(c, d, a) || dentro(c, d, b)
}

export function medirPoligono(v: Punto[]) {
  const n = v.length
  const sig = (i: number) => v[(i + 1) % n]
  const lados = v.map((p, i) => resta(sig(i), p))
  const longitudes = lados.map(largo)
  const orientada = v.reduce((s, p, i) => s + cruz(p, sig(i)), 0) / 2
  const angulos = v.map((p, i) => {
    const [u, w] = [lados[i], resta(v[(i + n - 1) % n], p)]
    const giro = Math.atan2(cruz(u, w), u[0] * w[0] + u[1] * w[1]) * GRADO
    return ((orientada > 0 ? giro : -giro) + 360) % 360
  })
  const cruzado = lados.some((_, i) => lados.some((_, j) => j > i + 1 && !(i === 0 && j === n - 1) && seCortan(v[i], sig(i), v[j], sig(j))))
  const valido = !cruzado && orientada !== 0 && longitudes.every(Boolean) && angulos.every((a) => a > 0.01 && Math.abs(a - 180) > 0.01)
  return {
    longitudes, angulos, valido, area: Math.abs(orientada), perimetro: longitudes.reduce((a, b) => a + b),
    nombre: valido ? clasificar(lados, longitudes, angulos) : null,
  }
}

function clasificar(lados: Punto[], l: number[], angulos: number[]) {
  const concavo = angulos.some((a) => a > 180)
  if (l.length === 3) return `Triángulo ${porLados(l)}`
  if (l.length > 4) return `${l.length === 5 ? 'Pentágono' : 'Hexágono'} ${concavo ? 'cóncavo' : 'convexo'}`
  if (concavo) return 'Cuadrilátero cóncavo'
  const paralelos = [[0, 2], [1, 3]].filter(([i, j]) => cruz(lados[i], lados[j]) === 0).length
  if (paralelos < 2) return paralelos ? 'Trapecio' : 'Trapezoide'
  const recto = lados[0][0] * lados[1][0] + lados[0][1] * lados[1][1] === 0
  return iguales(l[0], l[1]) ? (recto ? 'Cuadrado' : 'Rombo') : recto ? 'Rectángulo' : 'Paralelogramo'
}

const FIGURAS: Record<number, Punto[]> = {
  3: [[2, 1], [10, 1], [5, 6]],
  4: [[2, 1], [10, 1], [8, 6], [4, 6]],
  5: [[4, 1], [8, 1], [10, 4], [6, 7], [2, 4]],
  6: [[4, 1], [8, 1], [10, 4], [8, 7], [4, 7], [2, 4]],
}

export const figuras = simulador<Estado>({
  id: 'figuras',
  desempeno: 'C3.1',
  titulo: 'Constructor de figuras',
  guia: [
    'Arrastra un vértice, o elígelo y toca la cuadrícula. También puedes usar los botones o las flechas del teclado.',
    'Cada cuadrito mide 1 m de lado. Compara el perímetro (el borde) con el área (lo que encierra).',
    'Fíjate qué lados y ángulos deben ser iguales para que cambie el nombre de la figura.',
  ],
  inicial: { vertices: FIGURAS[4], elegido: 0, respuesta: '' },
  Vista: ({ estado: { vertices: v, elegido, respuesta }, cambiar }) => {
    const m = medirPoligono(v)
    const vertices = {
      ancho: 12, alto: 8, puntos: v, nombres: LETRAS, elegido, alElegir: (i: number) => cambiar({ elegido: i }),
      alMover: (i: number, p: Punto) => cambiar({ vertices: v.map((q, j) => (j === i ? p : q)) }),
    }
    return (
      <Mesa
        dibujo={
          <Lienzo {...vertices} descripcion="Cuadrícula con una figura de vértices movibles">
            {(px, py) => (
              <polygon
                points={v.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')} fill="var(--c3)" fillOpacity={m.valido ? 0.35 : 0.08}
                stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeDasharray={m.valido ? undefined : '6 5'}
              />
            )}
          </Lienzo>
        }
        resultado={
          m.valido
            ? <Titular frase="Toca la cuadrícula para llevar ahí el vértice elegido. Cada cuadrito mide 1 m.">{m.nombre}</Titular>
            : <p aria-live="polite" className="bg-aviso-suave p-3 font-semibold text-aviso">Los lados se cruzan o hay tres vértices alineados: separa los vértices para formar un polígono.</p>
        }
      >
        <Opciones
          etiqueta="Cantidad de lados" valor={v.length} opciones={[3, 4, 5, 6].map((n) => ({ valor: n, texto: `${n} lados` }))}
          alCambiar={(n) => cambiar({ vertices: FIGURAS[n], elegido: 0 })}
        />
        <MoverVertice {...vertices} />
        <Campo etiqueta="Tu respuesta (actividad 3)" valor={respuesta} alCambiar={(r) => cambiar({ respuesta: r })} />
        {m.valido && (
          <Lecturas>
            <Lectura etiqueta="Perímetro">{num(m.perimetro)} m</Lectura>
            <Lectura etiqueta="Área">{num(m.area)} m²</Lectura>
            <Lectura etiqueta="Lados">{v.map((_, i) => `${LETRAS[i]}${LETRAS[(i + 1) % v.length]}\u00a0${num(m.longitudes[i])}\u00a0m`).join(', ')}</Lectura>
            <Lectura etiqueta="Ángulos">{v.map((_, i) => `${LETRAS[i]}\u00a0${num(m.angulos[i])}°`).join(', ')}</Lectura>
          </Lecturas>
        )}
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'La comunidad cercará una chacra rectangular de 24 m². Constrúyela en la cuadrícula.',
      cumple: (e) => {
        const m = medirPoligono(e.vertices)
        return m.nombre === 'Rectángulo' && m.area === 24
      },
      ayuda: 'Busca dos números que multiplicados den 24 y usa cuatro ángulos rectos.',
      ejemplo: { vertices: [[2, 1], [8, 1], [8, 5], [2, 5]] },
    },
    {
      texto: 'Construye un trapecio (solo un par de lados paralelos) de 15 m² de área.',
      cumple: (e) => {
        const m = medirPoligono(e.vertices)
        return m.nombre === 'Trapecio' && m.area === 15
      },
      ayuda: 'Suma las dos bases, multiplica por la altura y divide entre 2. Por ejemplo, piensa en una altura de 3 m.',
      ejemplo: { vertices: [[1, 1], [7, 1], [5, 4], [1, 4]] },
    },
    {
      texto: 'Construye un cuadrado. Luego predice: si cada lado se hace 3 veces más largo, ¿por cuánto se multiplica el área? Escribe el número.',
      cumple: (e) => medirPoligono(e.vertices).nombre === 'Cuadrado' && cerca(e.respuesta, 9),
      ayuda: 'Con un cuadrado en pantalla, compara el área de uno de lado 2 con uno de lado 6. El largo y el ancho crecen a la vez.',
      ejemplo: { vertices: [[2, 1], [6, 1], [6, 5], [2, 5]], respuesta: '9' },
    },
  ],
})

export function medirTriangulo(v: Punto[]) {
  // El lado a es el opuesto al vértice A.
  const lados = [largo(resta(v[1], v[2])), largo(resta(v[2], v[0])), largo(resta(v[0], v[1]))]
  const existe = cruz(resta(v[1], v[0]), resta(v[2], v[0])) !== 0
  const [menor, medio, mayor] = [...lados].sort((p, q) => p - q)
  const suma = menor ** 2 + medio ** 2
  const exceso = Math.abs(suma - mayor ** 2) < 1e-6 ? 0 : suma - mayor ** 2
  const angulo = (a: number, b: number, c: number) => Number((Math.acos((b ** 2 + c ** 2 - a ** 2) / (2 * b * c)) * GRADO).toFixed(1))
  const [a, b, c] = lados
  const [enA, enB] = existe ? [angulo(a, b, c), angulo(b, a, c)] : [0, 0]
  return {
    lados, existe, menor, medio, mayor, suma, exceso,
    // El tercero se obtiene por diferencia para que el redondeo no altere la suma de 180°.
    angulos: existe ? [enA, enB, 180 - enA - enB] : [],
    porLados: porLados(lados),
    porAngulos: exceso === 0 ? 'rectángulo' : exceso > 0 ? 'acutángulo' : 'obtusángulo',
  }
}

export const triangulos = simulador<Estado>({
  id: 'triangulos',
  desempeno: 'C3.3',
  titulo: 'Triángulos',
  guia: [
    'Los ángulos cambian, pero observa su suma.',
    'Compara la suma de los dos lados menores con el lado mayor: ¿qué pasa cuando casi se alinean los vértices?',
    'Mira qué ocurre con los cuadrados de los lados justo cuando un ángulo mide 90°. Las medidas se redondean a un decimal.',
  ],
  inicial: { vertices: [[1, 1], [8, 1], [4, 6]], elegido: 0, respuesta: '' },
  Vista: ({ estado: { vertices: v, elegido, respuesta }, cambiar }) => {
    const t = medirTriangulo(v)
    const vertices = {
      ancho: 10, alto: 8, paso: 0.5, puntos: v, nombres: LETRAS, elegido, alElegir: (i: number) => cambiar({ elegido: i }),
      alMover: (i: number, p: Punto) => cambiar({ vertices: v.map((q, j) => (j === i ? p : q)) }),
    }
    const signo = t.exceso === 0 ? '=' : t.exceso > 0 ? '>' : '<'
    return (
      <Mesa
        dibujo={
          <Lienzo {...vertices} kx={34} ky={34} descripcion="Cuadrícula con un triángulo de vértices movibles">
            {(px, py) => (
              <>
                <polygon points={v.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')} fill="var(--c3)" fillOpacity="0.35" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
                {['a', 'b', 'c'].map((l, i) => {
                  const [p, q] = [v[(i + 1) % 3], v[(i + 2) % 3]]
                  const [x, y] = [px((p[0] + q[0]) / 2), py((p[1] + q[1]) / 2)]
                  const texto = `${l} = ${num(t.lados[i])}`
                  return (
                    <g key={l}>
                      <rect x={x - texto.length * 3.7} y={y - 9} width={texto.length * 7.4} height="18" fill="var(--card)" />
                      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700">{texto}</text>
                    </g>
                  )
                })}
              </>
            )}
          </Lienzo>
        }
        resultado={
          t.existe
            ? <Titular frase={`Ángulos: ${t.angulos.map((a, i) => `${LETRAS[i]}\u00a0${num(a)}°`).join(' + ')} = 180°`}>Triángulo {t.porLados} y {t.porAngulos}</Titular>
            : <p aria-live="polite" className="bg-aviso-suave p-3 font-semibold text-aviso">Los tres puntos están alineados: no se forma un triángulo. La suma de los dos lados menores es igual al mayor.</p>
        }
      >
        <MoverVertice {...vertices} />
        <Campo etiqueta="Tu respuesta en metros (actividad 3)" valor={respuesta} alCambiar={(r) => cambiar({ respuesta: r })} />
        <Lecturas>
          <Lectura etiqueta="Desigualdad triangular">{num(t.menor)} + {num(t.medio)} {t.existe ? '>' : '='} {num(t.mayor)}</Lectura>
          <Lectura etiqueta="Cuadrados de los lados">{num(t.menor ** 2)} + {num(t.medio ** 2)} = {num(t.suma)} {signo} {num(t.mayor ** 2)}</Lectura>
        </Lecturas>
        {t.existe && <p>{signo === '=' ? 'Se cumple el teorema de Pitágoras: hay un ángulo recto.' : 'Los cuadrados no son iguales: no hay ángulo recto.'}</p>}
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Forma un triángulo rectángulo, como la escuadra de un albañil.',
      cumple: (e) => {
        const t = medirTriangulo(e.vertices)
        return t.existe && t.porAngulos === 'rectángulo'
      },
      ayuda: 'Coloca dos lados sobre las líneas de la cuadrícula: uno horizontal y otro vertical.',
      ejemplo: { vertices: [[1, 1], [5, 1], [1, 4]] },
    },
    {
      texto: 'El techo de una casa en Ayacucho tiene forma de triángulo isósceles y obtusángulo. Constrúyelo.',
      cumple: (e) => {
        const t = medirTriangulo(e.vertices)
        return t.existe && t.porAngulos === 'obtusángulo' && t.porLados === 'isósceles'
      },
      ayuda: 'Deja una base larga y pon el tercer vértice justo sobre su punto medio, pero a poca altura.',
      ejemplo: { vertices: [[1, 1], [9, 1], [5, 3]] },
    },
    {
      texto: 'Una escalera se apoya en una pared: su pie está a 9 m de la pared y llega a 12 m de altura. ¿Cuánto mide la escalera? No cabe en la cuadrícula: ayúdate con un triángulo de catetos 3 y 4.',
      cumple: (e) => cerca(e.respuesta, 15, 0.05),
      ayuda: 'Los catetos 9 y 12 son el triple de 3 y 4. También puedes sumar los cuadrados de los catetos y sacar la raíz.',
      ejemplo: { respuesta: '15' },
    },
  ],
})
