import { fecha, num, conSigno, porc } from '@/lib/formato'
import { CATALOGO } from '@/laboratorio/catalogo'
import type { Comparacion, FilaMatriz, Hecho, Semana } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Indicador, Panel } from './bloques'
import { CodigoDesempeno, COMPETENCIAS, Nivel, TEMAS } from './competencias'
import { Columnas, Grafico, SERIES, SERIES_ESTUDIANTE, Semanal } from './graficos'

/** Quita la caja blanca de un `Panel` o `Grafico` en las pantallas del estudiante. */
export const SIN_CAJA = 'border-0! bg-transparent p-0 sm:p-0 [&_h2]:text-[1.4rem]'

/** Antes y después. Distingue puntos porcentuales de incremento relativo para no confundirlos.
 * `paraEstudiante`: sin medidas de investigación (puntos porcentuales, incremento relativo) y con nombres simples. */
export function Comparar({ c, paraEstudiante = false }: { c: Comparacion; paraEstudiante?: boolean }) {
  const series = paraEstudiante ? SERIES_ESTUDIANTE : SERIES
  if (c.pretest === null) return <p className="bg-muted p-4">La comparación aparecerá después del examen diagnóstico y del examen final.</p>
  const caja = paraEstudiante ? SIN_CAJA : undefined
  const dato = paraEstudiante ? 'border-t-3 border-foreground bg-transparent px-0 pt-3 pb-0' : undefined
  return (
    <div className={paraEstudiante ? 'grid gap-9' : 'grid gap-4'}>
      <div className={cn('grid grid-cols-2 lg:grid-cols-4', paraEstudiante ? 'gap-x-5 gap-y-6' : 'gap-0.5 max-lg:-mx-(--margen) max-lg:[&>div]:px-(--margen)')}>
        <Indicador className={dato} etiqueta="Examen inicial" valor={num(c.pretest, 2)} detalle={porc(c.porcentaje_inicial)} />
        <Indicador className={dato} etiqueta="Examen final" valor={num(c.postest, 2)} detalle={c.postest === null ? 'Pendiente' : porc(c.porcentaje_final)} />
        {c.completo && <Indicador className={dato} etiqueta="Diferencia" valor={`${conSigno(c.diferencia, 2)} puntos`} detalle={paraEstudiante ? 'en una nota de 0 a 20' : `${conSigno(c.puntos_porcentuales)} puntos porcentuales`} />}
        {c.completo && !paraEstudiante && <Indicador etiqueta="Incremento relativo" valor={c.incremento_relativo === null ? 'No aplica' : `${conSigno(c.incremento_relativo)} %`} detalle={c.incremento_relativo === null ? 'La nota inicial fue cero' : 'Respecto de la nota inicial'} />}
        {c.retencion !== null && <Indicador className={dato} etiqueta="Retención" valor={num(c.retencion, 2)} detalle={porc(c.porcentaje_retencion)} />}
      </div>
      {c.completo && (
        <>
          <Grafico
            className={caja} titulo="Antes y después por competencia" descripcion="Porcentaje de acierto en cada examen"
            tabla={{ columnas: ['Competencia', 'Inicial', 'Final', paraEstudiante ? 'Diferencia' : 'Diferencia (p. p.)'], filas: c.competencias.map((x) => [COMPETENCIAS[x.codigo].nombre, porc(x.pre), porc(x.post), conSigno(x.diferencia)]) }}
          >
            <Columnas datos={c.competencias.map((x) => ({ nombre: COMPETENCIAS[x.codigo].nombre.split(' ')[0], pre: x.pre, pos: x.post }))} series={[series.pre, series.pos]} />
          </Grafico>
          <div className={cn('grid md:grid-cols-2', paraEstudiante ? 'gap-9' : 'gap-4')}>
            <Panel className={caja} titulo="Dificultades superadas"><Codigos codigos={c.superadas} vacio="Ninguna todavía." /></Panel>
            <Panel className={caja} titulo="Por seguir trabajando"><Codigos codigos={c.persistentes} vacio="Ninguna: no quedan dificultades del examen inicial." /></Panel>
          </div>
        </>
      )}
    </div>
  )
}

export function Codigos({ codigos, vacio }: { codigos: string[]; vacio: string }) {
  return codigos.length ? <ul className="flex flex-wrap gap-2">{codigos.map((c) => <li key={c} className="flex items-center gap-1.5 text-sm"><CodigoDesempeno codigo={c} />{TEMAS[c]?.nombre}</li>)}</ul> : <p className="text-sm text-muted-foreground">{vacio}</p>
}

export const tablaSemanas = (semanas: Semana[]) => ({ columnas: ['Semana', 'Aciertos', 'Ejercicios', 'Minutos'], filas: semanas.map((s) => [fecha(s.semana), porc(s.porcentaje), s.ejercicios, s.minutos]) })

export function Evolucion({ semanas }: { semanas: Semana[] }) {
  const tabla = tablaSemanas(semanas)
  const vacio = !semanas.some((s) => s.ejercicios || s.minutos)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Grafico titulo="Aciertos por semana" descripcion="Correctos al primer intento" alto={230} tabla={tabla} vacio={!semanas.some((s) => s.porcentaje !== null)}><Semanal datos={semanas as never} campo="porcentaje" nombre="Aciertos" unidad="%" maximo={100} /></Grafico>
      <Grafico titulo="Tiempo de estudio por semana" descripcion="Minutos con actividad en la plataforma" alto={230} tabla={tabla} vacio={vacio}><Semanal datos={semanas as never} campo="minutos" nombre="Tiempo" unidad="min" /></Grafico>
    </div>
  )
}

const COLUMNAS = ['Desempeño', 'Inicial', 'Actual', 'Dominio', 'Final', 'Ejercicios', 'Última actividad', 'Dificultad identificada', 'Estado']
const COLUMNAS_ESTUDIANTE = ['Tema', 'Al empezar', 'Ahora', 'Avance', 'Examen final', 'Ejercicios', 'Última vez', 'Error más frecuente', 'Estado']

export function Matriz({ filas, paraEstudiante = false }: { filas: FilaMatriz[]; paraEstudiante?: boolean }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={paraEstudiante ? 'Cómo vas en tus 20 temas' : 'Seguimiento de los veinte desempeños'}>
      <table className="w-full min-w-4xl text-sm">
        <thead className="border-b-2 border-foreground text-left">
          <tr>{(paraEstudiante ? COLUMNAS_ESTUDIANTE : COLUMNAS).map((c) => <th key={c} scope="col" className="px-2 py-2 font-bold">{c}</th>)}</tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.codigo} className="border-t [&>td]:py-2">
              <th scope="row" className="max-w-64 px-2 py-2.5 text-left font-normal" title={f.descripcion}><span className="flex items-center gap-2"><CodigoDesempeno codigo={f.codigo} />{f.nombre}</span></th>
              <td className="px-2"><Nivel nivel={f.nivel_inicial} /></td>
              <td className="px-2"><Nivel nivel={f.nivel} />{!f.evidencia_suficiente && f.nivel && <span className="block text-xs text-muted-foreground">{paraEstudiante ? 'aún es pronto' : 'preliminar'}</span>}</td>
              <td className="px-2 font-heading font-medium tabular-nums">{porc(f.dominio)}</td>
              <td className="px-2"><Nivel nivel={f.nivel_final} /></td>
              <td className="px-2 tabular-nums">{f.ejercicios}</td>
              <td className="px-2 whitespace-nowrap">{fecha(f.ultima_actividad)}</td>
              <td className="px-2">{f.dificultad_identificada}</td>
              <td className="px-2">{f.estado_texto}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TUTEO: Record<string, string> = { Comenzó: 'Comenzaste', Completó: 'Completaste', Rindió: 'Rendiste', Obtuvo: 'Obtuviste', Ingresó: 'Ingresaste', Cerró: 'Cerraste' }

/** Lo guardado nombra el simulador por su código interno («fracciones», «reto-1») y habla del estudiante en tercera persona. */
export function describir(texto: string, paraEstudiante = false) {
  const visible = texto.replace(/^Laboratorio «([\w-]+)»: reto-(\d+)$/, (_, id, n) => `Laboratorio «${CATALOGO.find((s) => s.id === id)?.titulo ?? id}»: actividad ${n}`)
  return paraEstudiante ? visible.replace(/^\S+/, (v) => TUTEO[v] ?? v) : visible
}

export function Historial({ hechos, paraEstudiante }: { hechos: Hecho[]; paraEstudiante?: boolean }) {
  if (!hechos.length) return <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>
  return (
    <ol>
      {hechos.map((h, i) => (
        <li key={i} className="flex items-baseline justify-between gap-4 border-t py-3">
          <span className="min-w-0">{describir(h.descripcion, paraEstudiante)}{h.desempeno && !h.descripcion.includes(h.desempeno) && <span className="text-muted-foreground"> · {h.desempeno}</span>}</span>
          <time dateTime={h.fecha} className="shrink-0 text-[0.95rem] text-muted-foreground">{fecha(h.fecha, 'hora')}</time>
        </li>
      ))}
    </ol>
  )
}
