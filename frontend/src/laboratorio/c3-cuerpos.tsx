import { RotateCcw } from 'lucide-react'
import { Suspense, lazy, type ComponentProps } from 'react'

import { Button } from '@/components/ui/button'
import { num } from '@/lib/formato'
import type { Forma } from '@/lib/tipos'
import { Cubos, Geometria, Solido, Vista as Silueta } from '@/visuales/geometricos'
import { Campo, cerca } from './c3-comun'
import { Dato, Deslizador, Mesa, Opciones } from './controles'
import type { Pieza } from './Escena3D'
import { simulador } from './tipos'

const Escena3D = lazy(() => import('./Escena3D'))
const Escena = (p: ComponentProps<typeof Escena3D>) => <Suspense fallback={p.alternativa}><Escena3D {...p} /></Suspense>

const NARANJA = '#f0712c'
const CLARO = '#fbb98c'
const TURQUESA = '#14b8a6'
const INDIGO = '#6366f1'
const CUERPOS = { prisma: 'Prisma', cubo: 'Cubo', cilindro: 'Cilindro', cono: 'Cono', piramide: 'Pirámide', esfera: 'Esfera' }
type Cuerpo = keyof typeof CUERPOS
const opciones = <T extends Cuerpo>(lista: T[]) => lista.map((valor) => ({ valor, texto: CUERPOS[valor] }))
const cm = (v: number) => `${num(v)} cm`
/** Radio medido al vértice de una base cuadrada. */
const alVertice = (lado: number) => lado / Math.SQRT2

// --- Volúmenes ------------------------------------------------------------------------------------------------------

interface EstadoVolumen { solido: Exclude<Cuerpo, 'esfera'>; ancho: number; fondo: number; alto: number; radio: number; nivel: number; respuesta: string }

export function medirVolumen(e: EstadoVolumen) {
  const redondo = e.solido === 'cilindro' || e.solido === 'cono'
  const punta = e.solido === 'cono' || e.solido === 'piramide'
  const ancho = redondo ? 2 * e.radio : e.ancho
  const fondo = redondo ? 2 * e.radio : e.solido === 'prisma' ? e.fondo : e.ancho
  const alto = e.solido === 'cubo' ? e.ancho : e.alto
  const nivel = Math.min(e.nivel, alto)
  const base = redondo ? Math.PI * e.radio ** 2 : ancho * fondo
  const hasta = (h: number) => (punta ? ((base * alto) / 3) * (1 - (1 - h / alto) ** 3) : base * h)
  return { redondo, punta, ancho, fondo, alto, nivel, base, lleno: hasta(nivel), ultima: nivel ? hasta(nivel) - hasta(nivel - 1) : 0 }
}

function piezasVolumen(e: EstadoVolumen): Pieza[] {
  const m = medirVolumen(e)
  const parte = (desde: number, hasta: number, extra: Pick<Pieza, 'color' | 'opacidad'>): Pieza => {
    const pos: Pieza['pos'] = [0, (desde + hasta) / 2 - m.alto / 2, 0]
    if (!m.redondo && !m.punta) return { forma: { t: 'caja', tam: [m.ancho, hasta - desde, m.fondo] }, pos, ...extra }
    const radio = m.redondo ? e.radio : alVertice(m.ancho)
    const a = (h: number) => (m.punta ? radio * (1 - h / m.alto) : radio)
    return { forma: { t: 'tronco', abajo: a(desde), arriba: a(hasta), alto: hasta - desde, lados: m.redondo ? 48 : 4 }, pos, ...extra }
  }
  return [
    ...Array.from({ length: m.nivel }, (_, i) => parte(i, i + 1, { color: i % 2 ? CLARO : NARANJA })),
    ...(m.nivel < m.alto ? [parte(m.nivel, m.alto, { color: NARANJA, opacidad: 0.16 })] : []),
  ]
}

export const volumenes = simulador<EstadoVolumen>({
  id: 'volumenes',
  desempeno: 'C3.2',
  titulo: 'Volúmenes',
  descripcion: 'Elige un cuerpo, cambia sus medidas y llénalo capa por capa.',
  guia: [
    'Cada capa tiene 1 cm de alto. Gira el cuerpo para verlo desde todos los lados.',
    'En el prisma, el cubo y el cilindro todas las capas son iguales. ¿Qué pasa en el cono y la pirámide?',
    'Duplica una sola medida y observa cuánto cambia el volumen.',
  ],
  inicial: { solido: 'prisma', ancho: 4, fondo: 2, alto: 5, radio: 3, nivel: 1, respuesta: '' },
  Vista: ({ estado: e, cambiar }) => {
    const m = medirVolumen(e)
    return (
      <Mesa
        dibujo={
          <Escena
            piezas={piezasVolumen(e)} tamano={Math.hypot(m.ancho, m.fondo, m.alto)}
            descripcion={`${CUERPOS[e.solido]} de ${num(m.alto)} cm de alto con ${m.nivel} capas llenas.`}
            alternativa={<Solido solido={e.solido} etiquetas={{ ...(m.redondo ? { radio: cm(e.radio) } : { ancho: cm(m.ancho), fondo: cm(m.fondo) }), alto: cm(m.alto) }} />}
          />
        }
      >
        <Opciones etiqueta="Cuerpo" valor={e.solido} opciones={opciones(['prisma', 'cubo', 'cilindro', 'cono', 'piramide'])} alCambiar={(solido) => cambiar({ solido })} />
        {m.redondo
          ? <Deslizador etiqueta="Radio de la base" valor={e.radio} min={1} max={6} unidad="cm" alCambiar={(radio) => cambiar({ radio })} />
          : <Deslizador etiqueta={e.solido === 'prisma' ? 'Ancho' : 'Lado'} valor={e.ancho} min={1} max={10} unidad="cm" alCambiar={(ancho) => cambiar({ ancho })} />}
        {e.solido === 'prisma' && <Deslizador etiqueta="Fondo" valor={e.fondo} min={1} max={10} unidad="cm" alCambiar={(fondo) => cambiar({ fondo })} />}
        {e.solido !== 'cubo' && <Deslizador etiqueta="Altura" valor={e.alto} min={1} max={10} unidad="cm" alCambiar={(alto) => cambiar({ alto })} />}
        <Deslizador etiqueta="Capas llenas" valor={m.nivel} min={0} max={m.alto} mostrar={`${m.nivel} de ${m.alto}`} alCambiar={(nivel) => cambiar({ nivel })} />
        <div className="grid grid-cols-2 gap-2">
          <Dato etiqueta="Área de la base">{num(m.base)} cm²</Dato>
          <Dato etiqueta="Última capa llena">{num(m.ultima)} cm³</Dato>
          <Dato etiqueta={m.nivel === m.alto ? 'Volumen total (está lleno)' : 'Volumen llenado hasta ahora'} className="col-span-2">{num(m.lleno)} cm³</Dato>
        </div>
        <Campo etiqueta="Tu respuesta (actividades 2 y 3)" valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'En la base de una caja de dulces entran 12 cubitos de 1 cm³. Arma ese prisma y llénalo con exactamente 3 capas.',
      cumple: (e) => {
        const m = medirVolumen(e)
        return e.solido === 'prisma' && m.base === 12 && m.nivel === 3
      },
      ayuda: 'El ancho por el fondo debe dar 12. Después sube el deslizador de capas hasta 3.',
      ejemplo: { fondo: 3, nivel: 3 },
    },
    {
      texto: 'Con un cono y un cilindro del mismo radio y la misma altura: ¿cuántos conos llenos de agua se necesitan para llenar el cilindro? Llena el cono por completo y escribe tu respuesta.',
      cumple: (e) => {
        const m = medirVolumen(e)
        return e.solido === 'cono' && m.nivel === m.alto && cerca(e.respuesta, 3, 0.01)
      },
      ayuda: 'Anota el volumen del cilindro lleno, cambia a cono sin mover las medidas, llénalo y divide ambos volúmenes.',
      ejemplo: { solido: 'cono', nivel: 5, respuesta: '3' },
    },
    {
      texto: 'Un silo para quinua es un cilindro de 2 m de radio y 15 m de altura. ¿Cuántos metros cúbicos caben? Usa π ≈ 3.14.',
      cumple: (e) => cerca(e.respuesta, 188.5, 0.5),
      ayuda: 'Calcula el área de la base circular, 3.14 × 2 × 2, y multiplícala por las 15 capas de 1 m.',
      ejemplo: { respuesta: '188.4' },
    },
  ],
})

// --- Secciones ------------------------------------------------------------------------------------------------------

interface EstadoSeccion { solido: Exclude<Cuerpo, 'cubo'>; medida: number; alto: number; h: number; respuesta: string }

/** Medida (lado o radio) y área del corte a la altura `h`. */
export function medirSeccion({ solido, medida, alto: altura, h: corte }: EstadoSeccion) {
  const alto = solido === 'esfera' ? 2 * medida : altura
  const h = Math.min(corte, alto)
  const cuadrada = solido === 'prisma' || solido === 'piramide'
  const valor = solido === 'esfera'
    ? Math.sqrt(Math.max(0, medida ** 2 - (h - medida) ** 2))
    : solido === 'cono' || solido === 'piramide' ? medida * (1 - h / alto) : medida
  return { alto, h, cuadrada, valor, hay: valor > 1e-6, area: cuadrada ? valor ** 2 : Math.PI * valor ** 2 }
}

function piezasSeccion(e: EstadoSeccion): Pieza[] {
  const s = medirSeccion(e)
  const lados = s.cuadrada ? 4 : 48
  const y = (v: number) => v - s.alto / 2
  const radio = (h: number) => {
    const { valor } = medirSeccion({ ...e, h })
    return s.cuadrada ? alVertice(valor) : valor
  }
  const parte = (desde: number, hasta: number, extra: Pick<Pieza, 'color' | 'opacidad'>): Pieza[] => {
    if (hasta - desde < 1e-6) return []
    if (e.solido === 'esfera') return [{ forma: { t: 'casquete', r: e.medida, desde: y(desde), hasta: y(hasta) }, pos: [0, 0, 0], ...extra }]
    return [{ forma: { t: 'tronco', abajo: radio(desde), arriba: radio(hasta), alto: hasta - desde, lados }, pos: [0, y((desde + hasta) / 2), 0], ...extra }]
  }
  const fino = s.alto / 250
  const tapa: Pieza = { forma: { t: 'tronco', abajo: radio(s.h), arriba: radio(s.h), alto: fino, lados }, pos: [0, y(s.h) + fino, 0], color: TURQUESA }
  return [
    ...parte(0, s.h, { color: NARANJA }),
    ...(s.hay ? [tapa] : []),
    ...parte(s.h, s.alto, { color: NARANJA, opacidad: 0.18 }),
    { forma: { t: 'plano', lado: e.medida * (s.cuadrada ? 1.6 : 2.7) }, pos: [0, y(s.h), 0], color: INDIGO, opacidad: 0.25 },
  ]
}

function Corte({ e }: { e: EstadoSeccion }) {
  const { valor, cuadrada, hay } = medirSeccion(e)
  const figura = (v: number, relleno: 'color' | 'ninguno'): Forma => (cuadrada
    ? { t: 'poligono', p: [[-v / 2, -v / 2], [v / 2, -v / 2], [v / 2, v / 2], [-v / 2, v / 2]], relleno }
    : { t: 'circulo', c: [0, 0], r: v, relleno })
  // El contorno de la sección más grande fija la escala: así se ve cómo se achica el corte.
  const formas = [figura(e.medida, 'ninguno')]
  if (hay) formas.push(figura(valor, 'color'))
  if (hay && !cuadrada) formas.push({ t: 'linea', p: [[0, 0], [valor, 0]] })
  const nombre = cuadrada ? `cuadrado de ${cm(valor)} de lado` : `círculo de ${cm(valor)} de radio`
  return (
    <figure className="grid justify-items-center gap-1">
      <div role="img" aria-label={hay ? `El corte es un ${nombre}` : 'El plano toca el cuerpo en un solo punto'} className="w-full max-w-52">
        <Geometria formas={formas} etiquetas={hay ? [{ x: cuadrada ? 0 : valor / 2, y: cuadrada ? 0 : e.medida * 0.12, texto: cm(valor) }] : []} />
      </div>
      <figcaption className="text-center text-sm text-muted-foreground">
        {hay ? `Visto desde arriba, el corte es un ${nombre}. El borde exterior es la sección más grande.` : 'El plano solo toca un punto: no hay superficie cortada.'}
      </figcaption>
    </figure>
  )
}

export const secciones = simulador<EstadoSeccion>({
  id: 'secciones',
  desempeno: 'C3.4',
  titulo: 'Secciones y cortes',
  descripcion: 'Corta un cuerpo con un plano paralelo a la base y estudia la figura que aparece.',
  guia: [
    'Sube y baja el plano: en algunos cuerpos el corte siempre es igual y en otros cambia de tamaño.',
    'Compara el dibujo plano del corte con el cuerpo en 3D.',
    'En el cono y la pirámide, a la mitad de la altura, ¿cuánto miden el radio o el lado del corte?',
  ],
  inicial: { solido: 'prisma', medida: 4, alto: 8, h: 3, respuesta: '' },
  Vista: ({ estado: e, cambiar }) => {
    const s = medirSeccion(e)
    const ancho = e.medida * (s.cuadrada ? 1.4 : 2.4)
    return (
      <Mesa
        dibujo={
          <Escena
            piezas={piezasSeccion(e)} tamano={Math.hypot(ancho, ancho, s.alto)} descripcion={`${CUERPOS[e.solido]} cortado a ${num(s.h)} cm de la base.`}
            alternativa={<Solido solido={e.solido} etiquetas={{ ...(s.cuadrada ? { lado: cm(e.medida) } : { radio: cm(e.medida) }), alto: cm(s.alto) }} />}
          />
        }
      >
        <Opciones etiqueta="Cuerpo" valor={e.solido} opciones={opciones(['prisma', 'cilindro', 'cono', 'piramide', 'esfera'])} alCambiar={(solido) => cambiar({ solido })} />
        <Deslizador etiqueta={s.cuadrada ? 'Lado de la base' : 'Radio'} valor={e.medida} min={1} max={6} unidad="cm" alCambiar={(medida) => cambiar({ medida })} />
        {e.solido !== 'esfera' && <Deslizador etiqueta="Altura del cuerpo" valor={e.alto} min={2} max={12} unidad="cm" alCambiar={(alto) => cambiar({ alto })} />}
        <Deslizador etiqueta="Altura del corte" valor={s.h} min={0} max={s.alto} paso={0.5} unidad="cm" alCambiar={(h) => cambiar({ h })} />
        <Corte e={e} />
        <Dato etiqueta="Área de la sección">{num(s.area)} cm²</Dato>
        <Campo etiqueta="Tu respuesta en cm² (actividad 3)" valor={e.respuesta} alCambiar={(respuesta) => cambiar({ respuesta })} />
      </Mesa>
    )
  },
  retos: [
    {
      texto: 'Parte una naranja (esfera) de modo que el corte sea el círculo más grande posible.',
      cumple: (e) => e.solido === 'esfera' && e.h === e.medida,
      ayuda: 'Mueve el plano y mira el área: crece hasta cierto punto y luego vuelve a bajar.',
      ejemplo: { solido: 'esfera', h: 4 },
    },
    {
      texto: 'Corta un cono para que el radio del corte sea la mitad del radio de la base.',
      cumple: (e) => e.solido === 'cono' && e.h === e.alto / 2,
      ayuda: 'El radio se achica de manera pareja al subir: si recorres una fracción de la altura, pierde esa misma fracción.',
      ejemplo: { solido: 'cono', h: 4 },
    },
    {
      texto: 'Un adorno de cerámica de Quinua, Ayacucho, es un cono de 12 cm de radio y 20 cm de altura. Se corta a 15 cm de la base. ¿Cuál es el área del corte? Usa π ≈ 3.14.',
      cumple: (e) => cerca(e.respuesta, 28.3, 0.3),
      ayuda: 'A 15 de 20 cm ya se recorrieron tres cuartos de la altura: queda un cuarto del radio. Con ese radio calcula el área del círculo.',
      ejemplo: { respuesta: '28.26' },
    },
  ],
})

// --- Vistas ---------------------------------------------------------------------------------------------------------

const TRES = [0, 1, 2]
const silueta = (alturas: number[]) => [3, 2, 1].map((piso) => alturas.map((h) => (h >= piso ? 1 : 0)))

/** `m[fila][columna]`, de atrás hacia adelante. Desde la derecha, la fila de adelante queda a la izquierda. */
export function medirVistas(m: number[][]) {
  const columnas = TRES.map((c) => Math.max(...m.map((f) => f[c])))
  const filas = m.map((f) => Math.max(...f)).reverse()
  return { columnas, filas, frontal: silueta(columnas), superior: m.map((f) => f.map((h) => (h ? 1 : 0))), lateral: silueta(filas), total: m.flat().reduce((a, b) => a + b) }
}

/** Las casillas ocupadas forman un cuadrado de 2 × 2. */
function esBloque(superior: number[][]) {
  const ocupadas = superior.flatMap((f, i) => f.flatMap((v, j) => (v ? [[i, j]] : [])))
  return ocupadas.length === 4 && [0, 1].every((eje) => Math.max(...ocupadas.map((o) => o[eje])) - Math.min(...ocupadas.map((o) => o[eje])) === 1)
}

const FILAS = ['atrás', 'el medio', 'adelante']
const COLUMNAS = ['izquierda', 'central', 'derecha']

export const vistas = simulador<{ alturas: number[][] }>({
  id: 'vistas',
  desempeno: 'C3.5',
  titulo: 'Vistas de cuerpos',
  descripcion: 'Construye con cubos y compara lo que se ve de frente, desde arriba y desde la derecha.',
  guia: [
    'Toca una casilla para apilar cubos: de 0 a 3 y vuelve a 0.',
    'Usa los botones «Frente», «Arriba» y «Derecha» para mirar el cuerpo desde cada posición.',
    'En cada vista se pierde una dimensión: cuerpos distintos pueden tener la misma vista.',
  ],
  inicial: { alturas: [[1, 1, 0], [1, 0, 0], [0, 0, 0]] },
  Vista: ({ estado: { alturas: m }, cambiar }) => {
    const v = medirVistas(m)
    const alto = Math.max(1, ...v.columnas)
    const piezas = m.flatMap((fila, f) => fila.flatMap((h, c) => Array.from({ length: h }, (_, z): Pieza => (
      { forma: { t: 'caja', tam: [1, 1, 1] }, pos: [c - 1, z + 0.5 - alto / 2, f - 1], color: NARANJA }
    ))))
    const siluetas = [
      { titulo: 'Vista frontal', celdas: v.frontal, texto: `Alturas de izquierda a derecha: ${v.columnas.join(', ')}` },
      { titulo: 'Vista superior', celdas: v.superior, texto: `Casillas ocupadas (1) y vacías (0), de atrás hacia adelante: ${v.superior.map((f) => f.join(' ')).join('; ')}` },
      { titulo: 'Vista lateral derecha', celdas: v.lateral, texto: `Alturas de adelante hacia atrás: ${v.filas.join(', ')}` },
    ]
    return (
      <div className="grid gap-5">
        <Mesa
          dibujo={
            <Escena
              piezas={piezas} tamano={5.2} descripcion={`Construcción de ${v.total} cubos.`} alternativa={<Cubos alturas={m} />}
              vistas={[{ texto: 'Frente', giro: [0, 0] }, { texto: 'Arriba', giro: [Math.PI / 2, 0] }, { texto: 'Derecha', giro: [0, -Math.PI / 2] }]}
            />
          }
        >
          <div className="grid justify-items-center gap-1.5">
            <p className="text-sm text-muted-foreground">Atrás</p>
            <div className="grid grid-cols-3 gap-1.5">
              {m.map((fila, f) => fila.map((h, c) => (
                <button
                  key={`${f}-${c}`} type="button" aria-label={`Fila de ${FILAS[f]}, columna ${COLUMNAS[c]}: ${h} cubos. Tocar para cambiar.`} data-lleno={h > 0}
                  className="size-14 rounded-lg border bg-card font-heading text-lg font-medium outline-none hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[lleno=true]:border-c3 data-[lleno=true]:bg-c3/20"
                  onClick={() => cambiar({ alturas: m.map((x, i) => x.map((y, j) => (i === f && j === c ? (y + 1) % 4 : y))) })}
                >
                  {h}
                </button>
              )))}
            </div>
            <p className="text-sm font-medium">▲ Frente</p>
          </div>
          <Dato etiqueta="Cubos usados">{v.total}</Dato>
          <Button variant="outline" size="lg" onClick={() => cambiar({ alturas: TRES.map(() => [0, 0, 0]) })}><RotateCcw /> Quitar todos los cubos</Button>
        </Mesa>
        <div className="grid gap-3 sm:grid-cols-3">
          {siluetas.map((s) => (
            <figure key={s.titulo} className="grid justify-items-center gap-2 rounded-xl border bg-card p-3">
              <div role="img" aria-label={s.texto} className="w-full"><Silueta celdas={s.celdas} /></div>
              <figcaption className="text-sm font-medium">{s.titulo}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    )
  },
  retos: [
    {
      texto: 'Apila cajas de fruta en el mercado: usa 6 cubos y que desde arriba se vea un cuadrado de 2 × 2.',
      cumple: (e) => {
        const v = medirVistas(e.alturas)
        return v.total === 6 && esBloque(v.superior)
      },
      ayuda: 'Ocupa cuatro casillas vecinas. Con un cubo en cada una llevas 4: apila los otros dos.',
      ejemplo: { alturas: [[2, 2, 0], [1, 1, 0], [0, 0, 0]] },
    },
    {
      texto: 'Construye una escalera: de frente se ven alturas de 1, 2 y 3 cubos (de izquierda a derecha) y desde arriba solo una fila de tres.',
      cumple: (e) => {
        const v = medirVistas(e.alturas)
        return v.columnas.join() === '1,2,3' && v.filas.filter(Boolean).length === 1
      },
      ayuda: 'Usa una sola fila y deja las otras dos vacías. La vista frontal muestra la altura de cada columna.',
      ejemplo: { alturas: [[0, 0, 0], [0, 0, 0], [1, 2, 3]] },
    },
    {
      texto: 'Logra que las tres vistas sean cuadrados completos de 3 × 3 usando la menor cantidad posible de cubos.',
      cumple: (e) => {
        const v = medirVistas(e.alturas)
        return [v.frontal, v.superior, v.lateral].every((x) => x.flat().every(Boolean)) && v.total === 15
      },
      ayuda: 'Desde arriba se necesita un cubo en cada casilla. Además basta una torre de 3 por fila y por columna: repártelas sin repetir.',
      ejemplo: { alturas: [[3, 1, 1], [1, 3, 1], [1, 1, 3]] },
    },
  ],
})
