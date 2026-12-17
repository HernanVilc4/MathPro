import { ArrowDown, ArrowLeft, ArrowUp, ClipboardPlus, FileDown, KeyRound, MessageSquarePlus, Pencil, RotateCcw, Route as IconoRuta, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar } from '@/comun/Avatar'
import { Editor, Ventana } from '@/comun/Editor'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Anillo, Campo, Encabezado, Indicador, Panel, useConfirmar } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { Codigos, Comparar, Evolucion, Historial, Matriz } from '@/comun/evolucion'
import { Grafico, RadarCompetencias, SERIES } from '@/comun/graficos'
import { useUsuario } from '@/comun/sesion'
import { api, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, hace, minutos, num, plural, porc } from '@/lib/formato'
import type { DatosVisual } from '@/lib/tipos'
import type { DatosFicha } from '@/lib/tiposPersonal'
import { Visual } from '@/visuales/Visual'
import { NuevaActividad } from './Actividades'
import { Etiqueta, useOpcionesDesempeno, useRestablecer } from './comunes'

interface PasoRuta { orden: number; codigo: string; nombre: string; estado: string; motivo: string; fijado: boolean }
interface ErrorEstudiante {
  id: number; desempeno: string; enunciado: string; visual: DatosVisual | null; respuesta_dada: string
  respuesta_correcta: { texto: string; visual: DatosVisual | null }; procedimiento: string[]
  tipo_error: string; intentos: number; estado: string; estado_texto: string; fecha: string; dificultad: number
}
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
        <ol className="grid gap-1.5">
          {elegidos.map((c, i) => (
            <li key={c} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
              <span className="w-5 text-center font-heading">{i + 1}</span><CodigoDesempeno codigo={c} /><span className="min-w-0 flex-1 truncate">{nombre(c)}</span>
              <Button size="icon-sm" variant="ghost" disabled={i === 0} aria-label={`Subir ${c}`} onClick={() => mover(i, -1)}><ArrowUp /></Button>
              <Button size="icon-sm" variant="ghost" disabled={i === elegidos.length - 1} aria-label={`Bajar ${c}`} onClick={() => mover(i, 1)}><ArrowDown /></Button>
            </li>
          ))}
        </ol>
      )}
      <fieldset className="grid max-h-56 gap-2 overflow-y-auto rounded-lg border p-3">
        <legend className="sr-only">Desempeños</legend>
        {pasos.map((p) => (
          <label key={p.codigo} className="flex items-center gap-2.5 text-sm">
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

function Seguimiento({ d }: { d: DatosFicha }) {
  const { id } = d.estudiante
  const usuario = useUsuario()
  const desempenos = useOpcionesDesempeno()
  const ruta = useDatos<PasoRuta[]>(`/estudiantes/${id}/ruta`)
  const [abierto, setAbierto] = useState<'recomendar' | 'observar' | 'ruta' | null>(null)
  const [observacion, setObservacion] = useState<DatosFicha['observaciones'][number] | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const ficha = [`/estudiantes/${id}/ficha`]
  const borrar = useAccion((o: number) => api.borrar(`/observaciones/${o}`), { exito: 'Observación eliminada', refresca: ficha })
  const cerrar = () => { setAbierto(null); setObservacion(null) }
  const pedirBorrar = (o: number) => confirmar({ titulo: 'Eliminar observación', texto: 'Esta acción no se puede deshacer.', aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(o) })
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Panel titulo="Recomendaciones" accion={<Button size="sm" variant="outline" onClick={() => setAbierto('recomendar')}><Pencil /> Indicar otra</Button>}>
        {d.recomendaciones.length
          ? (
            <ul className="grid gap-3">
              {d.recomendaciones.map((r) => (
                <li key={r.id} className={r.vigente ? 'rounded-lg bg-secondary p-3 text-secondary-foreground' : 'rounded-lg border p-3'}>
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
      <div className="grid gap-6">
        <Panel titulo="Observaciones" descripcion="Las ve el personal docente, no el estudiante." accion={<Button size="sm" variant="outline" onClick={() => setAbierto('observar')}><MessageSquarePlus /> Agregar</Button>}>
          {d.observaciones.length
            ? (
              <ul className="grid gap-3">
                {d.observaciones.map((o) => (
                  <li key={o.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      {o.desempeno && <CodigoDesempeno codigo={o.desempeno} />}<span className="flex-1">{o.docente} · {fecha(o.fecha, 'hora')}</span>
                      {o.docente === usuario.nombre && (
                        <>
                          <Button size="icon-sm" variant="ghost" aria-label="Editar observación" onClick={() => setObservacion(o)}><Pencil /></Button>
                          <Button size="icon-sm" variant="ghost" aria-label="Eliminar observación" onClick={() => pedirBorrar(o.id)}><Trash2 /></Button>
                        </>
                      )}
                    </div>
                    <p className="mt-1.5 text-base whitespace-pre-line">{o.texto}</p>
                  </li>
                ))}
              </ul>
            )
            : <p className="text-sm text-muted-foreground">Sin observaciones.</p>}
        </Panel>
        <Panel titulo="Ruta de aprendizaje" accion={Boolean(ruta.data?.length) && <Button size="sm" variant="outline" onClick={() => setAbierto('ruta')}><IconoRuta /> Priorizar</Button>}>
          <Datos consulta={ruta} filas={1}>
            {(pasos) => pasos.length
              ? (
                <ol className="grid gap-2 text-sm">
                  {pasos.map((p, i) => (
                    <li key={p.codigo} className="flex items-center gap-2.5">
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
          ruta={`/estudiantes/${id}/recomendaciones`} refresca={ficha} exito="Recomendación enviada" alCerrar={cerrar}
          campos={[{ clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos }, { clave: 'mensaje', etiqueta: 'Mensaje para el estudiante', tipo: 'area' }]}
        />
      )}
      {(abierto === 'observar' || observacion) && (
        <Editor
          titulo={observacion ? 'Editar observación' : 'Nueva observación'} ruta="/observaciones" id={observacion?.id} inicial={observacion ?? {}}
          fijo={{ estudiante: id }} refresca={ficha} exito="Observación guardada" alCerrar={cerrar}
          campos={[{ clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos, opcional: true }, { clave: 'texto', etiqueta: 'Observación', tipo: 'area' }]}
        />
      )}
      {dialogo}
    </div>
  )
}

function Errores({ d }: { d: DatosFicha }) {
  const consulta = useDatos<ErrorEstudiante[]>(`/estudiantes/${d.estudiante.id}/errores`)
  return (
    <div className="grid gap-6">
      <Panel titulo="Errores recurrentes" descripcion="Solo se clasifica un error cuando la respuesta da evidencia de su causa.">
        {d.errores_recurrentes.length
          ? (
            <ul className="flex flex-wrap gap-2">
              {d.errores_recurrentes.map((e) => <li key={e.desempeno + e.tipo} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"><CodigoDesempeno codigo={e.desempeno} />{e.tipo}<span className="font-heading font-medium">× {e.cantidad}</span></li>)}
            </ul>
          )
          : <p className="text-sm text-muted-foreground">No hay errores que se repitan.</p>}
      </Panel>
      <Datos consulta={consulta}>
        {(filas) => filas.length
          ? (
            <ul className="grid gap-3">
              {filas.map((e) => (
                <li key={e.id}>
                  <details className="group rounded-xl border bg-card">
                    <summary className="grid cursor-pointer gap-1.5 p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                      <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <CodigoDesempeno codigo={e.desempeno} /><Etiqueta tono={e.estado === 'superado' ? 'exito' : e.estado === 'pendiente' ? 'aviso' : 'neutro'}>{e.estado_texto}</Etiqueta>
                        {e.tipo_error} · {fecha(e.fecha)} · {plural(e.intentos, 'intento')}
                      </span>
                      <Texto linea className="line-clamp-2 group-open:line-clamp-none">{e.enunciado}</Texto>
                    </summary>
                    <div className="grid gap-4 border-t p-4">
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

function ResumenFicha({ d }: { d: DatosFicha }) {
  const r = d.resumen
  return (
    <>
      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <Panel className="flex items-center gap-5"><Anillo valor={d.progreso} etiqueta="Progreso general" /><p className="w-32 text-sm text-muted-foreground">Progreso hacia el nivel Logrado</p></Panel>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Indicador etiqueta="Ejercicios" valor={num(r.ejercicios, 0)} detalle={`${num(r.correctos, 0)} correctos · ${num(r.incorrectos, 0)} sin resolver`} />
          <Indicador etiqueta="Al primer intento" valor={num(r.primer_intento, 0)} detalle={`${r.con_ayuda} con ayuda · ${r.pistas} pistas`} />
          <Indicador etiqueta="Tiempo de estudio" valor={minutos(r.minutos)} detalle={`en ${plural(r.dias_activos, 'día')}`} />
          <Indicador etiqueta="Lecciones" valor={r.lecciones_completadas} detalle={`${r.lecciones_pendientes} pendientes · ${plural(r.practicas, 'práctica')}`} />
        </div>
      </div>
      <Comparar c={d.comparacion} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Grafico
          titulo="Perfil de competencias" alto={300} vacio={d.competencias.every((c) => c.dominio === null)}
          tabla={{ columnas: ['Competencia', 'Inicial', 'Actual', 'Final', 'Logrados'], filas: d.competencias.map((c) => [COMPETENCIAS[c.codigo].nombre, porc(c.inicial), porc(c.dominio), porc(c.final), `${c.logrados} de ${c.total}`]) }}
        >
          <RadarCompetencias datos={d.competencias.map((c) => ({ nombre: COMPETENCIAS[c.codigo].nombre.split(' ')[0], pre: c.inicial, actual: c.dominio, pos: c.final }))} series={[SERIES.pre, SERIES.actual, SERIES.pos]} />
        </Grafico>
        <div className="grid content-start gap-6">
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
      <Button asChild variant="link" className="mb-2 px-0"><Link to="/estudiantes"><ArrowLeft /> Estudiantes</Link></Button>
      <Encabezado
        titulo={e.nombre}
        acciones={(
          <>
            <Button variant="outline" onClick={() => restablecer(e.usuario, e.nombre)}><KeyRound /> Restablecer clave</Button>
            <Button variant="outline" onClick={() => setAsignar(true)}><ClipboardPlus /> Asignar actividad</Button>
            <Button disabled={pdf.isPending} onClick={() => pdf.mutate()}>{pdf.isPending ? <Girando /> : <FileDown />} Ficha en PDF</Button>
          </>
        )}
      >
        <div className="flex items-center gap-3">
          <Avatar avatar={e.avatar} />
          <p>{e.codigo} · {e.seccion ?? 'Sin sección'} · {e.periodo ?? 'Sin periodo'} · {e.institucion}<br />Registro: {fecha(e.registro, 'larga')} · Último ingreso: {hace(e.ultima_conexion)} · Grupo: {e.grupo}</p>
        </div>
      </Encabezado>
      <Tabs defaultValue="resumen">
        <div className="-mx-4 overflow-x-auto px-4 pb-1"><TabsList>{PESTANAS.map(([v, t]) => <TabsTrigger key={v} value={v}>{t}</TabsTrigger>)}</TabsList></div>
        <TabsContent value="resumen" className="grid gap-6 pt-4"><ResumenFicha d={d} /></TabsContent>
        <TabsContent value="desempenos" className="pt-4"><Panel titulo="Los veinte desempeños"><Matriz filas={d.matriz} /></Panel></TabsContent>
        <TabsContent value="errores" className="pt-4"><Errores d={d} /></TabsContent>
        <TabsContent value="seguimiento" className="pt-4"><Seguimiento d={d} /></TabsContent>
        <TabsContent value="historial" className="pt-4"><Panel titulo="Historial de actividad"><Historial hechos={d.historial} /></Panel></TabsContent>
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
