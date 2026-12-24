import { Anillo, Encabezado, Indicador, Panel } from '@/comun/bloques'
import { COMPETENCIAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Comparar, Evolucion, Historial, Matriz } from '@/comun/evolucion'
import { Grafico, RadarCompetencias, SERIES_ESTUDIANTE as SERIES } from '@/comun/graficos'
import { useDatos } from '@/lib/datos'
import { minutos, num, porc } from '@/lib/formato'
import type { Comparacion, FilaMatriz, Hecho, Resumen, ResumenCompetencia, Semana } from '@/lib/tipos'

interface DatosProgreso {
  progreso: number
  matriz: FilaMatriz[]
  competencias: ResumenCompetencia[]
  evolucion: Semana[]
  comparacion: Comparacion
  resumen: Resumen
  historial: Hecho[]
}

export default function Progreso() {
  const consulta = useDatos<DatosProgreso>('/mi/progreso')
  return (
    <>
      <Encabezado titulo="Mi progreso">Solo tú y tus docentes pueden ver esta información.</Encabezado>
      <Datos consulta={consulta}>
        {(d) => (
          <div className="grid gap-6">
            <div className="grid gap-4 md:grid-cols-[auto_1fr]">
              <Panel className="flex items-center gap-5"><Anillo valor={d.progreso} etiqueta="Progreso general" /><p className="w-32 text-sm text-muted-foreground">Cuánto te acercas a lograr los 20 temas</p></Panel>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Indicador etiqueta="Ejercicios" valor={num(d.resumen.ejercicios, 0)} detalle={`${num(d.resumen.primer_intento, 0)} al primer intento`} />
                <Indicador etiqueta="Con ayuda" valor={d.resumen.con_ayuda} detalle="También es aprender" />
                <Indicador etiqueta="Tiempo" valor={minutos(d.resumen.minutos)} detalle={`en ${d.resumen.dias_activos} días`} />
                <Indicador etiqueta="Errores superados" valor={d.resumen.errores_superados} detalle={`${d.resumen.errores_pendientes} por superar`} />
              </div>
            </div>
            <section aria-labelledby="comparacion" className="grid gap-4"><h2 id="comparacion" className="text-lg font-medium">Del examen inicial al final</h2><Comparar c={d.comparacion} paraEstudiante /></section>
            <Grafico
              titulo="Mis competencias" descripcion="Examen diagnóstico, avance de hoy y examen final" alto={320} vacio={d.competencias.every((c) => c.dominio === null)}
              tabla={{ columnas: ['Competencia', 'Inicial', 'Actual', 'Final'], filas: d.competencias.map((c) => [COMPETENCIAS[c.codigo].nombre, porc(c.inicial), porc(c.dominio), porc(c.final)]) }}
            >
              <RadarCompetencias
                datos={d.competencias.map((c) => ({ nombre: COMPETENCIAS[c.codigo].nombre.split(' ')[0], pre: c.inicial, actual: c.dominio, pos: c.final }))}
                series={[SERIES.pre, SERIES.actual, ...(d.comparacion.completo ? [SERIES.pos] : [])]}
              />
            </Grafico>
            <Evolucion semanas={d.evolucion} />
            <Panel titulo="Tus 20 temas"><Matriz filas={d.matriz} paraEstudiante /></Panel>
            <Panel titulo="Historial reciente"><Historial hechos={d.historial} /></Panel>
          </div>
        )}
      </Datos>
    </>
  )
}
