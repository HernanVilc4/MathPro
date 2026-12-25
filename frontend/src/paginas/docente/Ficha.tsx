import { ArrowDown, ArrowUp, FileDown, KeyRound, Pencil, RotateCcw, Route as IconoRuta, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar } from '@/comun/Avatar'
import { Editor, Ventana } from '@/comun/Editor'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Volver, Anillo, Campo, Encabezado, Indicador, Panel, useConfirmar } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { Codigos, Comparar, Evolucion, Historial, Matriz } from '@/comun/evolucion'
import { Grafico, RadarCompetencias, SERIES } from '@/comun/graficos'
import { useUsuario } from '@/comun/sesion'
import { api, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { NIVELES, fecha, hace, minutos, num, plural, porc } from '@/lib/formato'
import type { DatosVisual, Pagina } from '@/lib/tipos'
import type { Alerta, DatosFicha } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { NuevaActividad } from './Actividades'
import { AccionAlerta } from './Alertas'
import { Etiqueta, TONO_NIVEL, useOpcionesDesempeno, useRestablecer } from './comunes'

interface PasoRuta { orden: number; codigo: string; nombre: string; estado: string; motivo: string; fijado: boolean }
interface ErrorEstudiante {
  id: number; desempeno: string; enunciado: string; visual: DatosVisual | null; respuesta_dada: string
  respuesta_correcta: { texto: string; visual: DatosVisual | null }; procedimiento: string[]
  tipo_error: string; intentos: number; estado: string; estado_texto: string; fecha: string; dificultad: number
}
const enMinuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1)
const PESTANAS = [['resumen', 'Resumen'], ['desempenos', 'Desempeños'], ['errores', 'Errores'], ['seguimiento', 'Seguimiento'], ['historial', 'Historial']]

function EditorRuta({ id, pasos, alCerrar }: { id: number; pasos: PasoRuta[]; alCerrar: () => void }) {
  const [elegidos, setElegidos] = useState(() => pasos.filter((p) => p.fijado).map((p) => p.codigo))
  const [motivo, setMotivo] = useState('')
  const opciones = { refresca: [`/estudiantes/${id}`], alTerminar: alCerrar }
  const guardar = useAccion(() => api.put(`/estudiantes/${id}/ruta`, { orden: elegidos, motivo }), { exito: 'Ruta actualizada', ...opciones })
  const soltar = useAccion(() => api.borrar(`/estudiantes/${id}/ruta`), { exito: 'La ruta vuelve a ordenarse automáticamente', ...opciones })
  const mover = (i: number, salto: number) => setElegidos((l) => { const n = [...l]; [n[i], n[i + salto]] = [n[i + salto], n[i]]; return n })
  const nombre = (c: string) => pasos.find((p) => p.codigo === c)?.nombre
  return (
    <Ventana titulo="Priorizar la ruta" descripcion="Los desempeños elegidos irán primero, en este orden. El resto lo ordena el sistema según sus resultados." alCerrar={alCerrar}>
      {elegidos.length > 0 && (
        <ol className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
          {elegidos.map((c, i) => (
            <li key={c} className="flex items-center gap-2 border p-2 text-sm">
              <span className="w-5 text-center font-heading">{i + 1}</span><CodigoDesempeno codigo={c} /><span className="min-w-0 flex-1 truncate">{nombre(c)}</span>
              <Button size="icon-sm" variant="ghost" disabled={i === 0} aria-label={`Subir ${c}`} onClick={() => mover(i, -1)}><ArrowUp /></Button>
              <Button size="icon-sm" variant="ghost" disabled={i === elegidos.length - 1} aria-label={`Bajar ${c}`} onClick={() => mover(i, 1)}><ArrowDown /></Button>
            </li>
          ))}
        </ol>
      )}
      <fieldset className="grid max-h-56 min-w-0 overflow-y-auto border px-3">
        <legend className="sr-only">Desempeños</legend>
        {pasos.map((p) => (
          <label key={p.codigo} className="flex min-h-11 items-center gap-2.5 text-sm">
            <Checkbox checked={elegidos.includes(p.codigo)} onCheckedChange={(v) => setElegidos(v === true ? [...elegidos, p.codigo] : elegidos.filter((c) => c !== p.codigo))} />
            <CodigoDesempeno codigo={p.codigo} />{p.nombre}
          </label>
        ))}
      </fieldset>
      <Campo etiqueta="Motivo para el estudiante (opcional)" ayuda="Lo verá junto a cada desempeño priorizado.">{(p) => <Input {...p} maxLength={300} value={motivo} onChange={(e) => setMotivo(e.target.value)} />}</Campo>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" disabled={soltar.isPending} onClick={() => soltar.mutate()}><RotateCcw /> Orden automático</Button>
        <Button disabled={!elegidos.length || guardar.isPending} onClick={() => guardar.mutate()}>{guardar.isPending && <Girando />} Guardar prioridad</Button>
      </div>
    </Ventana>
  )
}

function Observaciones({ d }: { d: DatosFicha }) {
  const usuario = useUsuario()
  const desempenos = useOpcionesDesempeno()
  const [editar, setEditar] = useState<Partial<DatosFicha['observaciones'][number]> | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const refresca = [`/estudiantes/${d.estudiante.id}/ficha`]
  const borrar = useAccion((o: number) => api.borrar(`/observaciones/${o}`), { exito: 'Observación eliminada', refresca })
  const pedirBorrar = (o: number) => confirmar({ titulo: 'Eliminar observación', texto: 'Esta acción no se puede deshacer.', aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(o) })
  return (
    <Panel titulo="Observaciones" descripcion="Las ve el personal docente, no el estudiante.">
      {d.observaciones.length
        ? (
          <ul className="grid gap-2.5">
            {d.observaciones.map((o) => (
              <li key={o.id} className="min-w-0 bg-muted p-3.5">
                <p className="text-base break-words whitespace-pre-line">{o.texto}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  {o.desempeno && <CodigoDesempeno codigo={o.desempeno} />}<span className="flex-1">{o.docente} · {fecha(o.fecha, 'hora')}</span>
                  {o.docente === usuario.nombre && (
                    <span className="-my-2 flex">
                      <Button size="icon" variant="ghost" aria-label="Editar observación" onClick={() => setEditar(o)}><Pencil /></Button>
                      <Button size="icon" variant="ghost" aria-label="Eliminar observación" onClick={() => pedirBorrar(o.id)}><Trash2 /></Button>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )
        : <p className="text-muted-foreground">Sin observaciones.</p>}
      <Button variant="outline" className="mt-3.5" onClick={() => setEditar({})}>Agregar observación</Button>
      {editar && (
        <Editor
          titulo={editar.id ? 'Editar observación' : 'Nueva observación'} ruta="/observaciones" id={editar.id} inicial={editar}
          fijo={{ estudiante: d.estudiante.id }} refresca={refresca} exito="Observación guardada" alCerrar={() => setEditar(null)}
          campos={[{ clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos, opcional: true }, { clave: 'texto', etiqueta: 'Observación', tipo: 'area' }]}
        />
      )}
      {dialogo}
    </Panel>
  )
}

function Seguimiento({ d }: { d: DatosFicha }) {
  const { id } = d.estudiante
  const desempenos = useOpcionesDesempeno()
  const ruta = useDatos<PasoRuta[]>(`/estudiantes/${id}/ruta`)
  const [abierto, setAbierto] = useState<'recomendar' | 'ruta' | null>(null)
  const cerrar = () => setAbierto(null)
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel titulo="Recomendaciones" accion={<Button size="sm" variant="outline" onClick={() => setAbierto('recomendar')}><Pencil /> Indicar otra</Button>}>
        {d.recomendaciones.length
          ? (
            <ul className="grid gap-3">
              {d.recomendaciones.map((r) => (
                <li key={r.id} className={r.vigente ? 'bg-secondary p-3 text-secondary-foreground' : 'border p-3'}>
                  <p className="flex flex-wrap items-center gap-2 text-sm">
                    {r.desempeno && <CodigoDesempeno codigo={r.desempeno} />}<span className="font-medium">{r.accion_texto}</span>{r.vigente && <Etiqueta tono="exito">Vigente</Etiqueta>}
                    <span className="ml-auto">{fecha(r.fecha, 'hora')}</span>
                  </p>
                  <p className="mt-1.5">{r.mensaje}</p>
                  <p className="mt-1 text-sm">Por qué: {r.motivo}{r.modificada_por && ` · ${r.modificada_por}`}</p>
                </li>
              ))}
            </ul>
          )
          : <p className="text-sm text-muted-foreground">Aparecerán después del diagnóstico.</p>}
      </Panel>
      <div className="grid gap-5">
        <Observaciones d={d} />
        <Panel titulo="Ruta de aprendizaje" accion={Boolean(ruta.data?.length) && <Button size="sm" variant="outline" onClick={() => setAbierto('ruta')}><IconoRuta /> Priorizar</Button>}>
          <Datos consulta={ruta} filas={1}>
            {(pasos) => pasos.length
              ? (
                <ol className="text-[0.95rem]">
                  {pasos.map((p, i) => (
                    <li key={p.codigo} className="flex min-h-11 items-center gap-2.5 border-t">
                      <span className="w-5 text-right text-muted-foreground tabular-nums">{i + 1}</span><CodigoDesempeno codigo={p.codigo} />
                      <span className="min-w-0 flex-1 truncate" title={p.motivo}>{p.nombre}</span>
                      {p.fijado && <Etiqueta tono="aviso">Priorizado</Etiqueta>}{p.estado === 'completado' && <Etiqueta tono="exito">Completado</Etiqueta>}{p.estado === 'en_curso' && <Etiqueta>En curso</Etiqueta>}
                    </li>
                  ))}
                </ol>
              )
              : <p className="text-sm text-muted-foreground">Se crea cuando entrega el diagnóstico.</p>}
          </Datos>
        </Panel>
      </div>
      {abierto === 'ruta' && ruta.data && <EditorRuta id={id} pasos={ruta.data} alCerrar={cerrar} />}
      {abierto === 'recomendar' && (
        <Editor
          titulo="Cambiar la recomendación" descripcion="Reemplaza la del sistema para ese desempeño. La anterior queda en el historial."
          ruta={`/estudiantes/${id}/recomendaciones`} refresca={[`/estudiantes/${id}/ficha`]} exito="Recomendación enviada" alCerrar={cerrar}
          campos={[{ clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos }, { clave: 'mensaje', etiqueta: 'Mensaje para el estudiante', tipo: 'area' }]}
        />
      )}
    </div>
  )
}

function Errores({ d }: { d: DatosFicha }) {
  const consulta = useDatos<ErrorEstudiante[]>(`/estudiantes/${d.estudiante.id}/errores`)
  return (
    <div className="grid gap-5">
      <Panel titulo="Errores recurrentes" descripcion="Solo se clasifica un error cuando la respuesta da evidencia de su causa.">
        {d.errores_recurrentes.length
          ? (
            <ul className="flex flex-wrap gap-2">
              {d.errores_recurrentes.map((e) => <li key={e.desempeno + e.tipo} className="flex items-center gap-2 border px-3 py-2 text-sm"><CodigoDesempeno codigo={e.desempeno} />{e.tipo}<span className="font-heading font-medium">× {e.cantidad}</span></li>)}
            </ul>
          )
          : <p className="text-sm text-muted-foreground">No hay errores que se repitan.</p>}
      </Panel>
      <Datos consulta={consulta}>
        {(filas) => filas.length
          ? (
            <ul className="grid gap-2.5">
              {filas.map((e) => (
                <li key={e.id}>
                  <details className="group bg-card">
                    <summary className="grid cursor-pointer gap-1.5 p-5">
                      <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <CodigoDesempeno codigo={e.desempeno} /><Etiqueta tono={e.estado === 'superado' ? 'exito' : e.estado === 'pendiente' ? 'aviso' : 'neutro'}>{e.estado_texto}</Etiqueta>
                        {e.tipo_error} · {fecha(e.fecha)} · {plural(e.intentos, 'intento')}
                      </span>
                      <Texto linea className="line-clamp-2 group-open:line-clamp-none">{e.enunciado}</Texto>
                    </summary>
                    <div className="grid gap-4 border-t p-5">
                      {e.visual && <Visual datos={e.visual} />}
                      <div><p className="text-sm text-muted-foreground">Respondió</p><Texto className="font-medium">{e.respuesta_dada || 'Sin respuesta'}</Texto></div>
                      <Solucion solucion={{ respuesta: e.respuesta_correcta, procedimiento: e.procedimiento, explicacion: '' }} />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )
          : <Vacio titulo="Sin errores registrados" />}
      </Datos>
    </div>
  )
}

/** Lo más urgente de sus alertas abiertas: la API las entrega por prioridad. */
function Empieza({ id }: { id: number }) {
  const a = useDatos<Pagina<Alerta>>(`/alertas?estudiante=${id}&abiertas=1&tamano=1`).data?.results[0]
  if (!a) return null
  return (
    <section aria-label="Alerta más urgente" className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-4 bg-portada px-5 py-5 text-portada-texto max-lg:-mx-(--margen) max-lg:-mt-1 lg:px-6">
      <div className="min-w-0 flex-[1_1_20rem]">
        <p className="text-[1.2rem] leading-7 font-bold">Empieza por aquí: {enMinuscula(a.motivo)}</p>
        <p className="mt-1">{a.recomendacion}</p>
      </div>
      <AccionAlerta a={a} sinFicha size="lg" className="max-sm:w-full" />
    </section>
  )
}

function Temas({ d }: { d: DatosFicha }) {
  return (
    <Panel titulo="Sus 20 temas" descripcion="Dominio en porcentaje. Subrayado: nivel inicial.">
      <div className="grid gap-x-10 gap-y-6.5 lg:grid-cols-2">
        {d.competencias.map(({ codigo, dominio }) => {
          const { icono: Icono, nombre, color } = COMPETENCIAS[codigo]
          return (
            <section key={codigo}>
              <h3 className="flex items-center gap-2 pb-2 text-base font-bold [font-stretch:100%]">
                <Icono className="size-5.5 shrink-0" strokeWidth={2.4} style={{ color }} aria-hidden /><span className="flex-1">{codigo} {nombre}</span>
                <span className="text-[1.2rem] font-extrabold [font-stretch:125%]" style={{ color }}>{porc(dominio)}</span>
              </h3>
              <ul>
                {d.matriz.filter((f) => f.competencia === codigo).map((f) => (
                  <li key={f.codigo} className="grid min-h-9.5 grid-cols-[2.25rem_1fr_3.25rem] items-center gap-2.5 border-t py-1 text-[0.95rem] leading-5">
                    <strong>{f.codigo}</strong><span>{f.nombre}</span>
                    <span className={cn('grid h-7 place-items-center font-medium tabular-nums', f.nivel ? TONO_NIVEL[f.nivel] : 'text-muted-foreground')}>
                      {f.dominio === null ? '—' : num(f.dominio, 0)}<span className="sr-only">{f.nivel ? ` %, ${NIVELES[f.nivel]}` : ' Sin datos'}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </Panel>
  )
}

function Causas({ id }: { id: number }) {
  const consulta = useDatos<ErrorEstudiante[]>(`/estudiantes/${id}/errores`)
  return (
    <Panel titulo="En qué se equivoca" descripcion="Errores sin superar, por causa probable">
      <Datos consulta={consulta} filas={1}>
        {(errores) => {
          const cuenta: Record<string, number> = {}
          for (const e of errores) if (e.estado !== 'superado') cuenta[e.tipo_error] = (cuenta[e.tipo_error] ?? 0) + 1
          const causas = Object.entries(cuenta).sort((a, b) => b[1] - a[1])
          return causas.length
            ? (
              <dl>
                {causas.map(([causa, n]) => (
                  <div key={causa} className="grid min-h-9 grid-cols-[9.5rem_minmax(0,1fr)_1.75rem] items-center gap-3 py-1 text-[0.95rem] leading-5">
                    <dt>{causa.replace(/^Error (.)/, (_, letra: string) => letra.toUpperCase())}</dt>
                    <dd className="col-start-3 row-start-1 text-right font-bold tabular-nums">{n}</dd>
                    <dd className="col-start-2 row-start-1 h-4 bg-muted" aria-hidden><div className="h-full bg-ring" style={{ width: `${(100 * n) / causas[0][1]}%` }} /></dd>
                  </div>
                ))}
              </dl>
            )
            : <p className="text-muted-foreground">No tiene errores sin superar.</p>
        }}
      </Datos>
    </Panel>
  )
}

function ResumenFicha({ d }: { d: DatosFicha }) {
  const r = d.resumen
  const { ultima_conexion: ultima, id } = d.estudiante
  const dominios = d.matriz.flatMap((f) => (f.dominio === null ? [] : [f.dominio]))
  return (
    <>
      <section aria-label="Resumen" className="grid grid-cols-2 gap-0.5 lg:grid-cols-4 [&_p:first-child]:font-semibold [&_p:first-child]:text-foreground">
        <Indicador etiqueta="Dominio promedio" valor={porc(dominios.length ? dominios.reduce((a, b) => a + b) / dominios.length : null)} detalle={plural(dominios.length, 'tema')} />
        <Indicador etiqueta="Al primer intento" valor={porc(r.ejercicios ? (100 * r.primer_intento) / r.ejercicios : null)} detalle={`${num(r.primer_intento, 0)} de ${plural(r.ejercicios, 'ejercicio')}`} />
        <Indicador etiqueta="Tiempo de estudio" valor={minutos(r.minutos)} detalle={`en ${plural(r.dias_activos, 'día')}`} />
        <Indicador etiqueta="Última conexión" valor={hace(ultima)} detalle={ultima && fecha(ultima, 'hora')} />
      </section>
      <Temas d={d} />
      <div className="grid items-start gap-5 lg:grid-cols-2"><Causas id={id} /><Observaciones d={d} /></div>

      <h2 className="mt-5 text-xl font-extrabold">Avance y exámenes</h2>
      <div className="grid gap-0.5 md:grid-cols-[auto_1fr]">
        <Panel className="flex items-center gap-5"><Anillo valor={d.progreso} etiqueta="Progreso general" /><p className="w-32 text-muted-foreground">Progreso hacia el nivel Logrado</p></Panel>
        <div className="grid grid-cols-2 gap-0.5 lg:grid-cols-4">
          <Indicador etiqueta="Ejercicios" valor={num(r.ejercicios, 0)} detalle={`${num(r.correctos, 0)} correctos · ${num(r.incorrectos, 0)} sin resolver`} />
          <Indicador etiqueta="Resueltos con ayuda" valor={num(r.con_ayuda, 0)} detalle={plural(r.pistas, 'pista')} />
          <Indicador etiqueta="Prácticas" valor={num(r.practicas, 0)} detalle="terminadas" />
          <Indicador etiqueta="Lecciones" valor={r.lecciones_completadas} detalle={`${r.lecciones_pendientes} pendientes`} />
        </div>
      </div>
      <Comparar c={d.comparacion} />
      <div className="grid gap-5 xl:grid-cols-2">
        <Grafico
          titulo="Perfil de competencias" alto={300} vacio={d.competencias.every((c) => c.dominio === null)}
          tabla={{ columnas: ['Competencia', 'Inicial', 'Actual', 'Final', 'Logrados'], filas: d.competencias.map((c) => [COMPETENCIAS[c.codigo].nombre, porc(c.inicial), porc(c.dominio), porc(c.final), `${c.logrados} de ${c.total}`]) }}
        >
          <RadarCompetencias datos={d.competencias.map((c) => ({ nombre: COMPETENCIAS[c.codigo].nombre.split(' ')[0], pre: c.inicial, actual: c.dominio, pos: c.final }))} series={[SERIES.pre, SERIES.actual, SERIES.pos]} />
        </Grafico>
        <div className="grid content-start gap-5">
          <Panel titulo="Desempeños por reforzar"><Codigos codigos={d.reforzar} vacio="Ninguno por ahora." /></Panel>
          <Panel titulo="Desempeños completados"><Codigos codigos={d.superados} vacio="Ninguno todavía." /></Panel>
        </div>
      </div>
      <Evolucion semanas={d.evolucion} />
    </>
  )
}

function Vista({ d }: { d: DatosFicha }) {
  const e = d.estudiante
  const [asignar, setAsignar] = useState(false)
  const { restablecer, dialogos } = useRestablecer()
  const pdf = useAccion(() => descargar(`/reportes/individual/${e.id}`))
  return (
    <>
      <Volver a="/estudiantes">Estudiantes</Volver>
      <Encabezado
        titulo={e.nombre}
        acciones={(
          <>
            <Button variant="outline" onClick={() => restablecer(e.usuario, e.nombre)}><KeyRound /> Restablecer clave</Button>
            <Button variant="outline" disabled={pdf.isPending} onClick={() => pdf.mutate()}>{pdf.isPending ? <Girando /> : <FileDown />} Ficha en PDF</Button>
            <Button onClick={() => setAsignar(true)}>Asignar actividad</Button>
          </>
        )}
      >
        <div className="flex items-center gap-3 lg:max-w-xl">
          <Avatar avatar={e.avatar} />
          <p>{e.codigo} · {e.seccion ?? 'Sin sección'} · {e.periodo ?? 'Sin periodo'} · {e.institucion}<br />Registro: {fecha(e.registro, 'larga')} · Grupo: {e.grupo}</p>
        </div>
      </Encabezado>
      <Empieza id={e.id} />
      <Tabs defaultValue="resumen">
        <div className="-mx-(--margen) overflow-x-auto px-(--margen) pb-1"><TabsList>{PESTANAS.map(([v, t]) => <TabsTrigger key={v} value={v}>{t}</TabsTrigger>)}</TabsList></div>
        <TabsContent value="resumen" className="grid gap-5 pt-3 text-base"><ResumenFicha d={d} /></TabsContent>
        <TabsContent value="desempenos" className="pt-3 text-base"><Panel titulo="Los veinte desempeños"><Matriz filas={d.matriz} /></Panel></TabsContent>
        <TabsContent value="errores" className="pt-3 text-base"><Errores d={d} /></TabsContent>
        <TabsContent value="seguimiento" className="pt-3 text-base"><Seguimiento d={d} /></TabsContent>
        <TabsContent value="historial" className="pt-3 text-base"><Panel titulo="Historial de actividad"><Historial hechos={d.historial} /></Panel></TabsContent>
      </Tabs>
      {asignar && <NuevaActividad estudiante={e} alCerrar={() => setAsignar(false)} />}
      {dialogos}
    </>
  )
}

export default function Ficha() {
  const { id } = useParams()
  const consulta = useDatos<DatosFicha>(`/estudiantes/${id}/ficha`)
  return <Datos consulta={consulta}>{(d) => <Vista key={d.estudiante.id} d={d} />}</Datos>
}
