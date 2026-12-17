import { BellRing, Clock, FileDown, FileSpreadsheet, HeartHandshake, TrendingUp, UsersRound } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado, Indicador, Panel } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { CeldaCalor, Columnas, Grafico, RadarCompetencias, SERIES, Semanal } from '@/comun/graficos'
import { descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { NIVELES, conSigno, fecha, minutos, num, porc } from '@/lib/formato'
import type { DatosPanel } from '@/lib/tiposPersonal'
import { BarraFiltros, Solicitudes, Tabla, useFiltros } from './comunes'

const corto = (c: keyof typeof COMPETENCIAS) => COMPETENCIAS[c].nombre.split(' ')[0]

function MapaCalor({ d, elegir }: { d: DatosPanel; elegir: (codigo: string) => void }) {
  return (
    <Panel titulo="Dominio de los desempeños" descripcion="Porcentaje por estudiante. Elige un código para filtrar o un nombre para abrir su ficha." className="mt-6">
      <div className="max-h-[34rem] overflow-auto" tabIndex={0} role="region" aria-label="Mapa de calor de desempeños">
        <table className="border-separate border-spacing-0.5 text-sm">
          <thead className="sticky top-0 z-10 bg-card">
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card px-2 py-2 text-left font-medium">Estudiante</th>
              {d.desempenos.map((x) => <th key={x.codigo} scope="col" className="p-0"><button type="button" title={x.nombre} onClick={() => elegir(x.codigo)} className="w-full rounded px-1 py-2 font-heading text-xs font-medium hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">{x.codigo}</button></th>)}
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row" className="sticky left-0 bg-card px-2 text-left font-medium">Promedio</th>{d.desempenos.map((x) => <CeldaCalor key={x.codigo} valor={x.actual} className="font-semibold" etiqueta={`Promedio en ${x.codigo}: ${porc(x.actual)}`} />)}</tr>
            {d.estudiantes.map((e) => (
              <tr key={e.id}>
                <th scope="row" className="sticky left-0 max-w-44 truncate bg-card px-2 text-left font-normal"><Link to={`/estudiantes/${e.id}`} className="hover:underline">{e.nombre}</Link></th>
                {d.desempenos.map((x) => <CeldaCalor key={x.codigo} valor={e.dominio[x.codigo]} etiqueta={`${e.nombre}, ${x.codigo}: ${porc(e.dominio[x.codigo])}`} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        0 % <span className="h-2.5 w-32 rounded-full" style={{ background: 'linear-gradient(90deg, rgb(var(--calor) / 0.08), rgb(var(--calor) / 0.9))' }} aria-hidden /> 100 % · El punto indica que aún no hay datos.
      </p>
    </Panel>
  )
}

function Contenido({ d, f }: { d: DatosPanel; f: ReturnType<typeof useFiltros> }) {
  const i = d.indicadores
  const radar = d.radar.map((r) => ({ nombre: corto(r.codigo), pre: r.pre, actual: r.actual, pos: r.pos }))
  const tablaRadar = { columnas: ['Competencia', 'Pretest', 'Dominio actual', 'Postest'], filas: d.radar.map((r) => [COMPETENCIAS[r.codigo].nombre, porc(r.pre), porc(r.actual), porc(r.pos)]) }
  const tablaSemanas = { columnas: ['Semana', 'Estudiantes activos', 'Ejercicios', 'Aciertos', 'Minutos'], filas: d.semanas.map((s) => [fecha(s.semana), s.estudiantes, s.ejercicios, porc(s.porcentaje), num(s.minutos, 0)]) }
  const secciones = d.secciones.map((s) => ({ nombre: s.seccion, pre: s.pre, actual: s.dominio, pos: s.pos, minutos: s.minutos }))
  const niveles = [...Object.entries(NIVELES), ['sin_datos', 'Sin datos']].map(([c, nombre]) => ({ nombre, n: d.niveles[c as 'inicial'] }))
  if (!i.estudiantes) return <Vacio titulo="No hay estudiantes con estos filtros">Cambia o quita los filtros para ver resultados.</Vacio>
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta="Estudiantes" icono={<UsersRound />} valor={i.estudiantes} detalle={`${i.activos} activos · ${i.inactivos} inactivos`} />
        <Indicador etiqueta="Promedio del pretest" valor={num(i.pretest, 2)} detalle={`${i.rindieron_pretest} rindieron`} />
        <Indicador etiqueta="Promedio del postest" valor={num(i.postest, 2)} detalle={`${i.rindieron_postest} rindieron`} />
        <Indicador etiqueta="Mejora promedio" icono={<TrendingUp />} valor={i.mejora === null ? '—' : `${conSigno(i.mejora, 2)} puntos`} detalle={`${i.con_ambos} con ambos exámenes`} />
        <Indicador etiqueta="Actividades completadas" valor={porc(i.actividades_completadas)} detalle={`${i.asignadas_completas} de ${i.asignadas} asignadas`} />
        <Indicador etiqueta="Tiempo promedio" icono={<Clock />} valor={minutos(i.minutos_promedio)} detalle="por estudiante" />
        <Link to={`/estudiantes?apoyo=1${f.valores.seccion ? `&seccion=${f.valores.seccion}` : ''}`} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><Indicador etiqueta="Necesitan apoyo" icono={<HeartHandshake />} valor={i.necesitan_apoyo} detalle="Ver quiénes son" className="h-full hover:border-ring" /></Link>
        <Link to="/alertas" className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><Indicador etiqueta="Alertas pendientes" icono={<BellRing />} valor={i.alertas} detalle={i.competencia_dificil ? `Mayor dificultad: ${COMPETENCIAS[i.competencia_dificil.codigo].nombre}` : undefined} className="h-full hover:border-ring" /></Link>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Grafico titulo="Pretest y postest por competencia" descripcion="Promedio de acierto" tabla={tablaRadar}><Columnas datos={radar} series={[SERIES.pre, SERIES.pos]} /></Grafico>
        <Grafico titulo="Perfil de competencias" descripcion="Inicio, dominio actual y examen final" tabla={tablaRadar}>
          {radar.length > 2 ? <RadarCompetencias datos={radar} series={[SERIES.pre, SERIES.actual, SERIES.pos]} /> : <Columnas datos={radar} series={[SERIES.pre, SERIES.actual, SERIES.pos]} />}
        </Grafico>
        <Grafico titulo="Aciertos por semana" descripcion="Correctos al primer intento" tabla={tablaSemanas} vacio={!d.semanas.some((s) => s.ejercicios)}><Semanal datos={d.semanas as never} campo="porcentaje" nombre="Aciertos" unidad="%" maximo={100} /></Grafico>
        <Grafico titulo="Tiempo de estudio por semana" descripcion="Minutos activos de todo el grupo" tabla={tablaSemanas} vacio={!d.semanas.some((s) => s.minutos)}><Semanal datos={d.semanas as never} campo="minutos" nombre="Tiempo" unidad="min" /></Grafico>
        <Grafico titulo="Distribución por nivel" descripcion="Según el dominio promedio de cada estudiante" tabla={{ columnas: ['Nivel', 'Estudiantes'], filas: niveles.map((n) => [n.nombre, n.n]) }}>
          <Columnas datos={niveles} series={[{ clave: 'n', nombre: 'Estudiantes', color: 'var(--serie-pos)' }]} maximo="auto" unidad="" />
        </Grafico>
        <Grafico
          titulo="Respuestas correctas en práctica" descripcion="Al primer intento, por competencia" vacio={!d.respuestas.length}
          tabla={{ columnas: ['Competencia', 'Ejercicios', 'Correctas'], filas: d.respuestas.map((r) => [COMPETENCIAS[r.codigo].nombre, num(r.ejercicios, 0), porc(r.porcentaje)]) }}
        >
          <Columnas datos={d.respuestas.map((r) => ({ nombre: corto(r.codigo), n: r.porcentaje }))} series={[{ clave: 'n', nombre: 'Correctas', color: 'var(--serie-pos)' }]} />
        </Grafico>
        <Grafico
          titulo="Progreso por sección" descripcion="Promedio de cada medida"
          tabla={{ columnas: ['Sección', 'Estudiantes', 'Pretest', 'Dominio actual', 'Postest'], filas: d.secciones.map((s) => [s.seccion, s.estudiantes, porc(s.pre), porc(s.dominio), porc(s.pos)]) }}
        >
          <Columnas datos={secciones} series={[SERIES.pre, SERIES.actual, SERIES.pos]} />
        </Grafico>
        <Grafico titulo="Tiempo de estudio por sección" descripcion="Minutos promedio por estudiante" tabla={{ columnas: ['Sección', 'Minutos'], filas: d.secciones.map((s) => [s.seccion, num(s.minutos, 0)]) }}>
          <Columnas datos={secciones} series={[{ clave: 'minutos', nombre: 'Minutos', color: 'var(--serie-pos)' }]} maximo="auto" unidad="min" />
        </Grafico>
      </div>

      <MapaCalor d={d} elegir={(codigo) => f.poner({ desempeno: f.valores.desempeno === codigo ? '' : codigo })} />

      <Panel titulo="Avance por desempeño" descripcion="Promedio del grupo en cada momento" className="mt-6">
        <Tabla etiqueta="Avance por desempeño" columnas={['Desempeño', 'Pretest', 'Dominio actual', 'Postest', 'Diferencia']}>
          {d.desempenos.map((x) => (
            <tr key={x.codigo}>
              <th scope="row" className="text-left font-normal"><span className="flex items-center gap-2"><CodigoDesempeno codigo={x.codigo} />{x.nombre}</span></th>
              <td className="tabular-nums">{porc(x.pre)}</td><td className="tabular-nums">{porc(x.actual)}</td><td className="tabular-nums">{porc(x.pos)}</td>
              <td className="tabular-nums">{x.pre !== null && x.pos !== null ? `${conSigno(x.pos - x.pre)} p. p.` : '—'}</td>
            </tr>
          ))}
        </Tabla>
      </Panel>
    </>
  )
}

export default function PanelDocente() {
  const f = useFiltros()
  const consulta = useDatos<DatosPanel>(`/panel${f.query}`, { conservar: true })
  const bajar = useAccion((formato: string) => descargar(`/reportes/grupal/${formato}${f.query}`))
  return (
    <>
      <Encabezado
        titulo="Panel de seguimiento"
        acciones={(
          <>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate('pdf')}>{bajar.isPending ? <Girando /> : <FileDown />} Reporte PDF</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate('xlsx')}><FileSpreadsheet /> Excel</Button>
          </>
        )}
      >
        Los reportes descargados respetan los filtros elegidos.
      </Encabezado>
      <Solicitudes />
      <BarraFiltros f={f} estudiantes={consulta.data?.estudiantes} />
      <div className={consulta.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined} aria-busy={consulta.isFetching}>
        <Datos consulta={consulta} filas={4}>{(d) => <Contenido d={d} f={f} />}</Datos>
      </div>
    </>
  )
}
