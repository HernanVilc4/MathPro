import { ArrowRight } from 'lucide-react'

import { fecha, num, conSigno, porc } from '@/lib/formato'
import type { Comparacion, FilaMatriz, Hecho, Semana } from '@/lib/tipos'
import { Indicador, Panel } from './bloques'
import { CodigoDesempeno, COMPETENCIAS, Nivel, TEMAS } from './competencias'
import { Columnas, Grafico, SERIES, SERIES_ESTUDIANTE, Semanal } from './graficos'

/** Antes y después. Distingue puntos porcentuales de incremento relativo para no confundirlos. */
/** `paraEstudiante`: sin medidas de investigación (puntos porcentuales, incremento relativo) y con nombres simples. */
export function Comparar({ c, paraEstudiante = false }: { c: Comparacion; paraEstudiante?: boolean }) {
  const series = paraEstudiante ? SERIES_ESTUDIANTE : SERIES
  if (c.pretest === null) return <p className="rounded-lg bg-muted p-4 text-sm">La comparación aparecerá después del examen diagnóstico y del examen final.</p>
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta="Examen inicial" valor={num(c.pretest, 2)} detalle={porc(c.porcentaje_inicial)} />
        <Indicador etiqueta="Examen final" valor={num(c.postest, 2)} detalle={c.postest === null ? 'Pendiente' : porc(c.porcentaje_final)} />
        {c.completo && <Indicador etiqueta="Diferencia" valor={`${conSigno(c.diferencia, 2)} puntos`} detalle={paraEstudiante ? 'en una nota de 0 a 20' : `${conSigno(c.puntos_porcentuales)} puntos porcentuales`} />}
        {c.completo && !paraEstudiante && <Indicador etiqueta="Incremento relativo" valor={c.incremento_relativo === null ? 'No aplica' : `${conSigno(c.incremento_relativo)} %`} detalle={c.incremento_relativo === null ? 'La nota inicial fue cero' : 'Respecto de la nota inicial'} />}
        {c.retencion !== null && <Indicador etiqueta="Retención" valor={num(c.retencion, 2)} detalle={porc(c.porcentaje_retencion)} />}
      </div>
      {c.completo && (
        <>
          <Grafico
            titulo="Antes y después por competencia" descripcion="Porcentaje de acierto en cada examen"
            tabla={{ columnas: ['Competencia', 'Inicial', 'Final', paraEstudiante ? 'Diferencia' : 'Diferencia (p. p.)'], filas: c.competencias.map((x) => [COMPETENCIAS[x.codigo].nombre, porc(x.pre), porc(x.post), conSigno(x.diferencia)]) }}
          >
            <Columnas datos={c.competencias.map((x) => ({ nombre: COMPETENCIAS[x.codigo].nombre.split(' ')[0], pre: x.pre, pos: x.post }))} series={[series.pre, series.pos]} />
          </Grafico>
          <div className="grid gap-4 md:grid-cols-2">
            <Panel titulo="Dificultades superadas"><Codigos codigos={c.superadas} vacio="Ninguna todavía." /></Panel>
            <Panel titulo="Por seguir trabajando"><Codigos codigos={c.persistentes} vacio="Ninguna: no quedan dificultades del examen inicial." /></Panel>
          </div>
        </>
      )}
    </div>
  )
}

export function Codigos({ codigos, vacio }: { codigos: string[]; vacio: string }) {
  return codigos.length ? <ul className="flex flex-wrap gap-2">{codigos.map((c) => <li key={c} className="flex items-center gap-1.5 text-sm"><CodigoDesempeno codigo={c} />{TEMAS[c]?.nombre}</li>)}</ul> : <p className="text-sm text-muted-foreground">{vacio}</p>
}

export function Evolucion({ semanas }: { semanas: Semana[] }) {
  const tabla = { columnas: ['Semana', 'Aciertos', 'Ejercicios', 'Minutos'], filas: semanas.map((s) => [fecha(s.semana), porc(s.porcentaje), s.ejercicios, s.minutos]) }
  const vacio = !semanas.some((s) => s.ejercicios || s.minutos)
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Grafico titulo="Aciertos por semana" descripcion="Correctos al primer intento" alto={230} tabla={tabla} vacio={vacio}><Semanal datos={semanas as never} campo="porcentaje" nombre="Aciertos" unidad="%" maximo={100} /></Grafico>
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
        <thead className="text-left text-muted-foreground">
          <tr>{(paraEstudiante ? COLUMNAS_ESTUDIANTE : COLUMNAS).map((c) => <th key={c} scope="col" className="px-2 py-2 font-medium">{c}</th>)}</tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.codigo} className="border-t">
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

export function Historial({ hechos }: { hechos: Hecho[] }) {
  if (!hechos.length) return <p className="text-sm text-muted-foreground">Sin actividad registrada.</p>
  return (
    <ol className="grid gap-3">
      {hechos.map((h, i) => (
        <li key={i} className="flex items-start gap-3 text-sm">
          <ArrowRight className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">{h.descripcion}{h.desempeno && <span className="text-muted-foreground"> · {h.desempeno}</span>}</span>
          <time dateTime={h.fecha} className="shrink-0 text-muted-foreground">{fecha(h.fecha, 'hora')}</time>
        </li>
      ))}
    </ol>
  )
}
