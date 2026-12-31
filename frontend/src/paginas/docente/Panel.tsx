import { FileDown, FileSpreadsheet, TrendingUp, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado, Indicador, Panel } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS, Nivel, competenciaDe } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { Columnas, Grafico, MomentosCompetencias, SERIES, Semanal } from '@/comun/graficos'
import { useUsuario } from '@/comun/sesion'
import { consulta as url, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { NIVELES, conSigno, fecha, minutos, num, plural, porc } from '@/lib/formato'
import type { Nivel as TipoNivel } from '@/lib/tipos'
import type { DatosPanel } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'
import { AccionAlerta } from './Alertas'
import { ResumenIA } from './ConIA'
import { AVANZADOS, BarraFiltros, FiltroCompetencia, FiltroSeccion, Prioridad, Solicitudes, TONO_NIVEL, Tabla, temasIniciales, useFiltros, useSecciones } from './comunes'

const corto = (c: keyof typeof COMPETENCIAS) => COMPETENCIAS[c].nombre.split(' ')[0]
type Filtros = ReturnType<typeof useFiltros>

/** `a`: lo urgente. En el teléfono su número va primero y en grande, como en una portada. */
function Dato({ etiqueta, valor, detalle, a, destaca }: { etiqueta: string; valor: ReactNode; detalle: string; a?: string; destaca?: boolean }) {
  const clase = cn('block px-5 py-4 lg:px-4.5', destaca ? 'bg-maiz text-[#10262b]' : 'bg-card', a && 'max-lg:flex max-lg:flex-col hover:underline')
  const cuerpo = (
    <>
      <span className={cn('block text-[0.95rem] leading-5 font-semibold', a && 'max-lg:text-base max-lg:leading-5.5')}>{etiqueta}</span>
      <span className={cn('mt-1 mb-0.5 block font-heading text-2xl font-extrabold tracking-tight [font-stretch:125%]', a && 'max-lg:order-first max-lg:mt-0 max-lg:text-[2.5rem] max-lg:leading-11 max-lg:font-black')}>{valor}</span>
      <span className={cn('block text-sm', !destaca && 'text-muted-foreground')}>{detalle}</span>
    </>
  )
  return a ? <Link to={a} className={clase}>{cuerpo}</Link> : <div className={clase}>{cuerpo}</div>
}

/** En el teléfono, lo urgente va sin caja, dentro del margen de la página y con el título de una lista por hacer. */
const SIN_CAJA = 'max-sm:bg-transparent max-sm:py-0 max-sm:[&_h2]:text-[1.45rem]'

function AlertasPendientes({ d, enlace }: { d: DatosPanel; enlace: string }) {
  return (
    <Panel
      className={SIN_CAJA}
      titulo={<><span className="sm:hidden">Atiende primero</span><span className="max-sm:hidden">Alertas pendientes</span></>}
      accion={<Link to={enlace} className="flex min-h-11 items-center font-bold underline underline-offset-4 sm:-my-2"><span>Ver todas<span className="max-sm:sr-only"> las alertas</span></span></Link>}
    >
      {d.alertas.length
        ? (
          <ul>
            {d.alertas.map((a, n) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t py-3.5 max-sm:border-t-3 max-sm:border-foreground max-sm:pb-4.5">
                <div className="min-w-0 flex-[1_1_18rem]">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <Prioridad valor={a.prioridad} texto={a.prioridad_texto} />
                    <Link to={`/estudiantes/${a.estudiante}`} className="font-bold underline underline-offset-2 max-sm:order-last max-sm:basis-full max-sm:text-lg">{a.nombre}</Link>
                    {(a.desempeno ?? a.competencia) && <CodigoDesempeno codigo={(a.desempeno ?? a.competencia)!} />}
                  </p>
                  <p className="mt-1.5 text-[0.95rem] max-sm:text-base"><strong>Por qué:</strong> {a.motivo}</p>
                  <p className="mt-0.5 text-[0.95rem] max-sm:text-base"><strong>Qué hacer:</strong> {a.recomendacion}</p>
                </div>
                <AccionAlerta a={a} className={cn('max-sm:h-12 max-sm:w-full', n > 0 && 'max-sm:border-foreground max-sm:bg-transparent max-sm:text-foreground max-sm:hover:bg-muted')} />
              </li>
            ))}
          </ul>
        )
        : <p className="border-t pt-4 text-muted-foreground">No hay alertas pendientes en este grupo.</p>}
    </Panel>
  )
}

function PorNivel({ d }: { d: DatosPanel }) {
  const total = d.indicadores.estudiantes
  const filas = [...(Object.keys(NIVELES) as TipoNivel[]), ...(d.niveles.sin_datos ? ['sin_datos' as const] : [])]
  return (
    <Panel titulo="Estudiantes por nivel" descripcion="Según su dominio promedio" className="max-sm:order-1">
      <dl>
        {filas.map((n) => (
          <div key={n} className="grid min-h-9.5 grid-cols-[8rem_minmax(0,1fr)_1.75rem] items-center gap-3">
            <dt>{n === 'sin_datos' ? <span className="text-sm text-muted-foreground">Sin datos</span> : <Nivel nivel={n} className="w-full" />}</dt>
            <dd className="col-start-3 row-start-1 text-right text-lg font-bold tabular-nums">{d.niveles[n]}</dd>
            <dd className="col-start-2 row-start-1 h-4.5 bg-muted" aria-hidden><div className="h-full bg-c1" style={{ width: `${(100 * d.niveles[n]) / total}%` }} /></dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}

function MasDificiles({ d, grupos }: { d: DatosPanel; grupos: string }) {
  const temas = d.desempenos.filter((x) => x.actual !== null).sort((a, b) => a.actual! - b.actual!).slice(0, 5)
  return (
    <Panel titulo="Desempeños con más dificultad" descripcion="Dominio promedio del grupo" className={cn(SIN_CAJA, 'flex-1 max-sm:my-3')}>
      {temas.length
        ? (
          <ol className="mb-4">
            {temas.map((x) => (
              <li key={x.codigo} className="flex min-h-11 max-sm:min-h-12 max-sm:text-base items-center justify-between gap-3 border-t text-[0.95rem]">
                <span className="flex gap-2.5"><CodigoDesempeno codigo={x.codigo} />{x.nombre}</span><strong className="whitespace-nowrap tabular-nums">{porc(x.actual)}</strong>
              </li>
            ))}
          </ol>
        )
        : <p className="mb-4 text-muted-foreground">Aún no hay datos.</p>}
      <Button variant="outline" className="w-full max-sm:h-13" asChild><Link to={grupos}>Formar grupos de apoyo</Link></Button>
    </Panel>
  )
}

const VISIBLES = 12

function Mapa({ d, elegir }: { d: DatosPanel; elegir: (codigo: string) => void }) {
  const [todos, setTodos] = useState(false)
  const u = d.umbrales
  const nivelDe = (v: number): TipoNivel => (v < u.en_proceso ? 'inicial' : v < u.logrado ? 'en_proceso' : v < u.destacado ? 'logrado' : 'destacado')
  const orden = d.estudiantes.map((e) => ({ e, n: temasIniciales(e.dominio, u.en_proceso) })).sort((a, b) => b.n - a.n).map((x) => x.e)
  const leyenda: [TipoNivel, number, number][] = [['inicial', 0, u.en_proceso - 1], ['en_proceso', u.en_proceso, u.logrado - 1], ['logrado', u.logrado, u.destacado - 1], ['destacado', u.destacado, 100]]
  const celda = (de: string, codigo: string, v: number | null | undefined) => {
    const texto = `${de}, ${codigo}: ${typeof v === 'number' ? `${porc(v)}, ${NIVELES[nivelDe(v)]}` : 'sin datos'}`
    return <td key={codigo} title={texto} aria-label={texto} className={cn('h-10 min-w-10 border-r-2 border-b-2 border-card text-center font-medium tabular-nums', typeof v === 'number' ? TONO_NIVEL[nivelDe(v)] : 'text-muted-foreground')}>{typeof v === 'number' ? Math.round(v) : '·'}</td>
  }
  return (
    <Panel titulo="Dominio por estudiante y desempeño" descripcion="En porcentaje. Primero, quienes tienen más desempeños en nivel inicial. Elige un código para filtrar por ese desempeño." className="mt-5 sm:p-6">
      <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Qué significa cada color">
        {leyenda.map(([n, de, a]) => <li key={n} className="flex items-center gap-2"><span className={cn('grid h-6 min-w-7.5 place-items-center font-medium', TONO_NIVEL[n])} aria-hidden>{Math.round((de + a) / 2)}</span>{NIVELES[n]} ({num(de, 0)} a {num(a, 0)} %)</li>)}
        <li className="flex items-center gap-2"><span aria-hidden>·</span>Sin datos</li>
      </ul>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Mapa de dominio por estudiante y desempeño">
        <table className="w-full border-separate border-spacing-0 text-[0.95rem]">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card pr-3 pb-2 text-left align-bottom">Estudiante</th>
              {d.desempenos.map((x) => {
                const { icono: Icono, color } = COMPETENCIAS[competenciaDe(x.codigo)]
                return (
                  <th key={x.codigo} scope="col" className="p-0 pb-1">
                    <button type="button" title={x.nombre} onClick={() => elegir(x.codigo)} className="grid w-full justify-items-center gap-0.5 py-1 text-[0.8rem] font-bold hover:underline" style={{ color }}>
                      <Icono className="size-3.5" strokeWidth={2.6} aria-hidden />{x.codigo}
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {(todos ? orden : orden.slice(0, VISIBLES)).map((e) => (
              <tr key={e.id}>
                <th scope="row" className="sticky left-0 z-10 max-w-32 truncate bg-card pr-3 text-left font-medium sm:max-w-56"><Link to={`/estudiantes/${e.id}`} className="underline underline-offset-2 after:absolute after:inset-0">{e.nombre}</Link></th>
                {d.desempenos.map((x) => celda(e.nombre, x.codigo, e.dominio[x.codigo]))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><th scope="row" className="sticky left-0 z-10 bg-card pr-3 text-left font-extrabold whitespace-nowrap">Todo el grupo</th>{d.desempenos.map((x) => celda('Todo el grupo', x.codigo, x.actual))}</tr>
          </tfoot>
        </table>
      </div>
      {orden.length > VISIBLES && <Button variant="outline" className="mt-4 h-11 px-4" aria-expanded={todos} onClick={() => setTodos(!todos)}>{todos ? `Ver solo ${VISIBLES}` : `Ver los ${orden.length} estudiantes`}</Button>}
    </Panel>
  )
}

function Contenido({ d, f }: { d: DatosPanel; f: Filtros }) {
  const i = d.indicadores
  const radar = d.radar.map((r) => ({ nombre: corto(r.codigo), pre: r.pre, actual: r.actual, pos: r.pos }))
  const tablaRadar = { columnas: ['Competencia', 'Pretest', 'Dominio actual', 'Postest'], filas: d.radar.map((r) => [COMPETENCIAS[r.codigo].nombre, porc(r.pre), porc(r.actual), porc(r.pos)]) }
  const tablaSemanas = { columnas: ['Semana', 'Estudiantes activos', 'Ejercicios', 'Aciertos', 'Minutos'], filas: d.semanas.map((s) => [fecha(s.semana), s.estudiantes, s.ejercicios, porc(s.porcentaje), num(s.minutos, 0)]) }
  const secciones = d.secciones.map((s) => ({ nombre: s.seccion, pre: s.pre, actual: s.dominio, pos: s.pos, minutos: s.minutos }))
  if (!i.estudiantes) return <Vacio titulo="No hay estudiantes con estos filtros">Cambia o quita los filtros para ver resultados.</Vacio>
  const { seccion } = f.valores
  const apoyo = `/estudiantes?apoyo=1${seccion ? `&seccion=${seccion}` : ''}`
  const alertas = `/alertas?estado=pendiente${seccion ? `&seccion=${seccion}` : ''}`
  return (
    <>
      <section aria-label="Indicadores del grupo" className="grid grid-cols-2 gap-0.5 max-lg:-mx-(--margen) max-lg:[header+div_&]:-mt-4 lg:grid-cols-3 xl:grid-cols-6">
        <Dato etiqueta="Necesitan apoyo" valor={i.necesitan_apoyo} detalle="Ver quiénes son" a={apoyo} destaca={i.necesitan_apoyo > 0} />
        <Dato etiqueta="Alertas pendientes" valor={i.alertas} detalle={`${i.alertas_altas} de prioridad alta`} a={alertas} destaca={i.alertas > 0} />
        <Dato etiqueta="Dominio promedio" valor={porc(i.dominio)} detalle={`${plural(i.estudiantes, 'estudiante')}, ${plural(d.desempenos.length, 'desempeño')}`} />
        <Dato etiqueta="Estudiantes activos" valor={`${i.activos} de ${i.estudiantes}`} detalle={i.inactivos ? `${i.inactivos} sin ingresar en ${d.dias_sin_ingresar} días` : `en los últimos ${d.dias_sin_ingresar} días`} />
        <Dato etiqueta="Actividades hechas" valor={porc(i.actividades_completadas)} detalle={`${i.asignadas_completas} de ${i.asignadas} asignadas`} />
        <Dato etiqueta="Tiempo promedio" valor={minutos(i.minutos_promedio)} detalle="por estudiante" />
      </section>

      <div className="mt-5 grid max-sm:mt-6.5 items-stretch gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <AlertasPendientes d={d} enlace={alertas} />
        <div className="flex min-w-0 flex-col gap-5"><PorNivel d={d} /><MasDificiles d={d} grupos={`/actividades/grupos${url({ seccion })}`} /></div>
      </div>

      <Mapa d={d} elegir={(codigo) => f.poner({ desempeno: f.valores.desempeno === codigo ? '' : codigo })} />

      <h2 className="mt-10 text-xl font-extrabold">Exámenes y evolución</h2>
      <div className="mt-4 grid gap-0.5 max-lg:-mx-(--margen) sm:grid-cols-3 max-lg:[&>div]:px-(--margen)">
        <Indicador etiqueta="Promedio del pretest" valor={num(i.pretest, 2)} detalle={`${i.rindieron_pretest} rindieron`} />
        <Indicador etiqueta="Promedio del postest" valor={num(i.postest, 2)} detalle={`${i.rindieron_postest} rindieron`} />
        <Indicador etiqueta="Mejora promedio" icono={<TrendingUp />} valor={i.mejora === null ? '—' : `${conSigno(i.mejora, 2)} puntos`} detalle={`${i.con_ambos} con ambos exámenes`} />
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-2 xl:[&>:last-child:nth-child(odd)]:col-span-2">
        <Grafico titulo="Pretest y postest por competencia" descripcion="Promedio de acierto" tabla={tablaRadar}><Columnas datos={radar} series={[SERIES.pre, SERIES.pos]} /></Grafico>
        <Grafico titulo="Perfil de competencias" descripcion="Inicio, dominio actual y examen final" tabla={tablaRadar}>
          {radar.length > 2 ? <MomentosCompetencias datos={radar} series={[SERIES.pre, SERIES.actual, SERIES.pos]} /> : <Columnas datos={radar} series={[SERIES.pre, SERIES.actual, SERIES.pos]} />}
        </Grafico>
        <Grafico titulo="Aciertos por semana" descripcion="Correctos al primer intento" tabla={tablaSemanas} vacio={!d.semanas.some((s) => s.ejercicios)}><Semanal datos={d.semanas as never} campo="porcentaje" nombre="Aciertos" unidad="%" maximo={100} /></Grafico>
        <Grafico titulo="Tiempo de estudio por semana" descripcion="Minutos activos de todo el grupo" tabla={tablaSemanas} vacio={!d.semanas.some((s) => s.minutos)}><Semanal datos={d.semanas as never} campo="minutos" nombre="Tiempo" unidad="min" /></Grafico>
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

      <Panel titulo="Avance por desempeño" descripcion="Promedio del grupo en cada momento" className="mt-5">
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

/** Filtros que no están en la cabecera. */
const OTROS = ['desempeno', 'nivel', ...AVANZADOS]

/** En el teléfono, los controles siguen dentro de la franja petróleo del título: así lo urgente queda pegado a la cabecera. */
const FRANJA = cn(
  // En pantallas anchas, dos filas a la derecha del título: los filtros y, debajo, las descargas.
  'flex flex-wrap items-end gap-2.5 lg:max-w-152 min-[84rem]:justify-end lg:[header:has(>div>&)]:items-start lg:[&>div]:w-36 lg:[&>div:first-child]:w-48',
  'max-lg:-mx-(--margen) max-lg:-mt-4 max-lg:shrink-0 max-lg:basis-[calc(100%+2*var(--margen))] max-lg:bg-petroleo max-lg:px-(--margen) max-lg:pb-5 max-lg:text-white',
  'max-lg:[&_button]:border-white max-lg:[&_button]:text-white max-lg:[&_button:hover]:bg-white/15 max-lg:[&_button[aria-expanded=true]]:bg-white/15 max-lg:[&_select]:text-foreground',
  'max-sm:grid max-sm:grid-cols-2 max-sm:[&_select]:px-2 max-sm:[&>button]:gap-1 max-sm:[&>button]:px-1 max-sm:[&>button]:text-sm max-sm:[&>button_svg]:hidden',
)

export default function PanelDocente() {
  const f = useFiltros()
  const usuario = useUsuario()
  const consulta = useDatos<DatosPanel>(`/panel${f.query}`, { conservar: true })
  const bajar = useAccion((ruta: string) => descargar(`/reportes/${ruta}`))
  const secciones = useSecciones()
  const seccion = secciones.find((s) => String(s.id) === f.valores.seccion)
  // Sin sección elegida, el servidor responde con el aviso de elegir una.
  const semanal = `resumen-semanal${url({ seccion: f.valores.seccion || (secciones.length === 1 ? secciones[0].id : '') })}`
  const puestos = OTROS.filter((c) => f.valores[c]).length
  const [mas, setMas] = useState(puestos > 0)
  const i = consulta.data?.indicadores
  return (
    <>
      <Encabezado
        titulo="Panel de seguimiento"
        acciones={(
          <div className={FRANJA}>
            <FiltroSeccion f={f} /><FiltroCompetencia f={f} />
            <Button variant="outline" aria-expanded={mas} onClick={() => setMas(!mas)}>{mas ? 'Menos filtros' : 'Más filtros'}{!mas && puestos > 0 && ` (${puestos})`}</Button>
            {!mas && f.activos > 0 && <Button variant="ghost" className="max-lg:order-last" onClick={f.limpiar}><X /> Quitar filtros</Button>}
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate(`grupal/pdf${f.query}`)}>{bajar.isPending ? <Girando /> : <FileDown />} Reporte PDF</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate(`grupal/xlsx${f.query}`)}><FileSpreadsheet /> Excel</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate(semanal)}><FileDown /> Resumen semanal</Button>
            <ResumenIA ruta={`/panel/resumen-ia${f.query}`} texto="Errores de la semana" titulo="Errores de la semana y qué repasar" />
          </div>
        )}
      >
        {[seccion?.texto ?? 'Todas las secciones', usuario.institucion_nombre].filter(Boolean).join(', ')}
        {i && <span className="block lg:hidden">{plural(i.estudiantes, 'estudiante')}, {plural(i.activos, 'activo')} en los últimos {consulta.data!.dias_sin_ingresar} días</span>}
      </Encabezado>
      <Solicitudes />
      {mas && <BarraFiltros f={f} estudiantes={consulta.data?.estudiantes} />}
      <div className={consulta.isPlaceholderData ? 'opacity-60 transition-opacity' : undefined} aria-busy={consulta.isFetching}>
        <Datos consulta={consulta} filas={4}>{(d) => <Contenido d={d} f={f} />}</Datos>
      </div>
    </>
  )
}
