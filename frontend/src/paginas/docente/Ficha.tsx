import { FileDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useParams, useSearchParams } from 'react-router'

import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar } from '@/comun/Avatar'
import { Editor, Ventana } from '@/comun/Editor'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Volver, Anillo, Campo, Encabezado, Indicador, Panel, useConfirmar } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS, Nivel } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { Codigos, Comparar, Evolucion, describir } from '@/comun/evolucion'
import { Grafico, MomentosCompetencias, SERIES } from '@/comun/graficos'
import { useUsuario } from '@/comun/sesion'
import { api, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, hace, minutos, NIVELES, nota, num, plural } from '@/lib/formato'
import type { DatosVisual, Pagina } from '@/lib/tipos'
import type { Alerta, DatosFicha } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { NuevaActividad } from './Actividades'
import { AccionAlerta, WhatsApp } from './Alertas'
import { ComoResuelve } from './ComoResuelve'
import { MensajeIA, ResumenIA } from './ConIA'
import { InformeFamilia } from './InformeFamilia'
import { Etiqueta, TONO_NIVEL, Tabla, useOpcionesDesempeno, useRestablecer } from './comunes'

interface PasoRuta { orden: number; codigo: string; nombre: string; estado: string; motivo: string; fijado: boolean }
interface ErrorEstudiante {
  id: number; desempeno: string; enunciado: string; visual: DatosVisual | null; respuesta_dada: string
  respuesta_correcta: { texto: string; visual: DatosVisual | null }; procedimiento: string[]
  tipo_error: string; intentos: number; estado: string; estado_texto: string; fecha: string; dificultad: number
}
const enMinuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1)
const PESTANAS = [['resumen', 'Resumen'], ['desempenos', 'Desempeños'], ['errores', 'Errores'], ['resuelve', 'Cómo resuelve'], ['seguimiento', 'Seguimiento'], ['historial', 'Historial']]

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
        <ol className="min-w-0 border-b">
          {elegidos.map((c, i) => (
            <li key={c} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t py-1">
              <strong className="w-5 tabular-nums">{i + 1}</strong><CodigoDesempeno codigo={c} /><span className="min-w-0 flex-[1_1_9rem] leading-5">{nombre(c)}</span>
              <span className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" disabled={i === 0} aria-label={`Subir ${c}`} onClick={() => mover(i, -1)}>Subir</Button>
                <Button size="sm" variant="outline" disabled={i === elegidos.length - 1} aria-label={`Bajar ${c}`} onClick={() => mover(i, 1)}>Bajar</Button>
              </span>
            </li>
          ))}
        </ol>
      )}
      <fieldset className="min-w-0 border-2 border-input px-3.5 pb-1.5">
        <legend className="px-1.5 text-[0.95rem] font-bold">Agregar desempeños</legend>
        <div className="max-h-56 overflow-y-auto">
          {pasos.map((p) => (
            <label key={p.codigo} className="flex min-h-11 items-center gap-3 leading-5">
              <Checkbox className="ml-1" checked={elegidos.includes(p.codigo)} onCheckedChange={(v) => setElegidos(v === true ? [...elegidos, p.codigo] : elegidos.filter((c) => c !== p.codigo))} />
              <CodigoDesempeno codigo={p.codigo} />{p.nombre}
            </label>
          ))}
        </div>
      </fieldset>
      <Campo etiqueta="Motivo para el estudiante (opcional)" ayuda="Lo verá junto a cada desempeño priorizado.">{(p) => <Input {...p} maxLength={300} value={motivo} onChange={(e) => setMotivo(e.target.value)} />}</Campo>
      <DialogFooter>
        <Button variant="outline" disabled={soltar.isPending} onClick={() => soltar.mutate()}>Orden automático</Button>
        <Button disabled={!elegidos.length || guardar.isPending} onClick={() => guardar.mutate()}>{guardar.isPending && <Girando />} Guardar prioridad</Button>
      </DialogFooter>
    </Ventana>
  )
}

/** Las primeras `n` filas y un botón para ver el resto: así lo que sigue no queda lejos. */
function Tope<T>({ filas, n, todas, children }: { filas: T[]; n: number; todas: string; children: (visibles: T[]) => ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  return (
    <>
      {children(abierto ? filas : filas.slice(0, n))}
      {filas.length > n && <Button variant="outline" className="mt-4" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>{abierto ? 'Ver menos' : todas}</Button>}
    </>
  )
}

/** `lista`: con el botón arriba y separadas por líneas, para la pestaña de seguimiento. */
function Observaciones({ d, lista }: { d: DatosFicha; lista?: boolean }) {
  const usuario = useUsuario()
  const desempenos = useOpcionesDesempeno()
  const [editar, setEditar] = useState<Partial<DatosFicha['observaciones'][number]> | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const refresca = [`/estudiantes/${d.estudiante.id}/ficha`]
  const borrar = useAccion((o: number) => api.borrar(`/observaciones/${o}`), { exito: 'Observación eliminada', refresca })
  const pedirBorrar = (o: number) => confirmar({ titulo: 'Eliminar observación', texto: 'Esta acción no se puede deshacer.', aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(o) })
  const agregar = (texto: string) => <Button variant="outline" className={lista ? undefined : 'mt-3.5'} onClick={() => setEditar({})}>{texto}</Button>
  return (
    <Panel titulo="Observaciones" descripcion="Las ve el personal docente, no el estudiante." accion={lista && agregar('Agregar')}>
      {d.observaciones.length
        ? (
          <ul className={lista ? undefined : 'grid gap-2.5'}>
            {d.observaciones.map((o) => (
              <li key={o.id} className={cn('min-w-0', lista ? 'border-t py-3.5' : 'bg-muted p-3.5')}>
                <p className="flex flex-wrap items-center gap-x-2.5 text-[0.95rem] text-muted-foreground">{o.desempeno && <CodigoDesempeno codigo={o.desempeno} />}<span>{o.docente}, {fecha(o.fecha, 'hora')}</span></p>
                <p className="mt-0.5 break-words whitespace-pre-line">{o.texto}</p>
                {o.docente === usuario.nombre && (
                  <div className="mt-2.5 flex gap-2">
                    <Button size="sm" variant="outline" aria-label="Editar observación" onClick={() => setEditar(o)}>Editar</Button>
                    <Button size="sm" variant="outline" aria-label="Eliminar observación" onClick={() => pedirBorrar(o.id)}>Eliminar</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )
        : <p className={cn('text-muted-foreground', lista && 'border-t pt-3.5')}>Sin observaciones.</p>}
      {!lista && agregar('Agregar observación')}
      {editar && (
        <Editor
          titulo={editar.id ? 'Editar observación' : 'Nueva observación'} descripcion={`Sobre ${d.estudiante.nombre}. La ve el personal docente, no el estudiante.`} ruta="/observaciones" id={editar.id} inicial={editar}
          fijo={{ estudiante: d.estudiante.id }} refresca={refresca} exito="Observación guardada" alCerrar={() => setEditar(null)}
          campos={[{ clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos, opcional: true }, { clave: 'texto', etiqueta: 'Observación', tipo: 'area', ayuda: 'Describe lo que viste, no a la persona.' }]}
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
      <Panel titulo="Recomendaciones" accion={<Button size="sm" variant="outline" onClick={() => setAbierto('recomendar')}>Indicar otra</Button>}>
        {d.recomendaciones.length
          ? (
            <Tope filas={d.recomendaciones} n={4} todas={`Ver las ${d.recomendaciones.length} recomendaciones`}>
              {(filas) => (
                <ul>
                  {filas.map((r) => (
                    <li key={r.id} className="border-t py-3">
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-muted-foreground">
                        {r.desempeno && <CodigoDesempeno codigo={r.desempeno} />}<Etiqueta tono={r.vigente ? 'exito' : 'neutro'}>{r.vigente ? 'Vigente' : 'Anterior'}</Etiqueta>
                        <span>{r.accion_texto}, {fecha(r.fecha, 'hora')}</span>
                      </p>
                      <p className="mt-1 font-bold">{r.mensaje}</p>
                      <p className="mt-0.5 text-[0.95rem]">Por qué: {r.motivo}{r.modificada_por && ` La indicó ${r.modificada_por}.`}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Tope>
          )
          : <p className="text-muted-foreground">Aparecerán después del diagnóstico.</p>}
      </Panel>
      <Observaciones d={d} lista />
      <Panel titulo="Ruta de aprendizaje" className="lg:col-span-2" accion={Boolean(ruta.data?.length) && <Button size="sm" variant="outline" onClick={() => setAbierto('ruta')}>Priorizar</Button>}>
        <Datos consulta={ruta} filas={1}>
          {(pasos) => pasos.length
            ? (
              <ol>
                {pasos.map((p, i) => (
                  <li key={p.codigo} className="flex min-h-11 items-center gap-2.5 border-t">
                    <strong className="w-6 tabular-nums">{i + 1}</strong><CodigoDesempeno codigo={p.codigo} />
                    <span className="min-w-0 flex-1 py-1 leading-5" title={p.motivo}>{p.nombre}</span>
                    {p.fijado && <Etiqueta tono="aviso">Priorizado</Etiqueta>}{p.estado === 'completado' && <Etiqueta tono="exito">Completado</Etiqueta>}{p.estado === 'en_curso' && <Etiqueta>En curso</Etiqueta>}
                  </li>
                ))}
              </ol>
            )
            : <p className="text-muted-foreground">Se crea cuando entrega el diagnóstico.</p>}
        </Datos>
      </Panel>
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
      <Panel titulo="Errores que se repiten" descripcion="Solo se clasifica un error cuando la respuesta da evidencia de su causa.">
        {d.errores_recurrentes.length
          ? (
            <ul>
              {d.errores_recurrentes.map((e) => <li key={e.desempeno + e.tipo} className="flex min-h-11 items-center gap-3 border-t py-1.5"><CodigoDesempeno codigo={e.desempeno} /><span className="flex-1 leading-5">{e.tipo}</span><strong className="whitespace-nowrap tabular-nums">{plural(e.cantidad, 'vez', 'veces')}</strong></li>)}
            </ul>
          )
          : <p className="text-muted-foreground">No hay errores que se repitan.</p>}
      </Panel>
      <Datos consulta={consulta}>
        {(filas) => filas.length
          ? (
            <Tope filas={filas} n={10} todas={`Ver los ${filas.length} errores`}>
              {(visibles) => (
                <ul className="grid gap-2.5 max-lg:-mx-(--margen)">
                  {visibles.map((e) => (
                    <li key={e.id} className="min-w-0">
                      <details className="group bg-card">
                        <summary className="grid cursor-pointer gap-1.5 p-5 sm:px-6">
                          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-muted-foreground">
                            <CodigoDesempeno codigo={e.desempeno} /><Etiqueta tono={e.estado === 'superado' ? 'exito' : e.estado === 'pendiente' ? 'aviso' : 'neutro'}>{e.estado_texto}</Etiqueta>
                            <span>{e.tipo_error}, {fecha(e.fecha)}, {plural(e.intentos, 'intento')}</span>
                          </span>
                          <Texto linea className="line-clamp-2 text-[1.05rem] font-semibold group-open:line-clamp-none">{e.enunciado}</Texto>
                          <span>Respondió: <Texto linea className="font-bold">{e.respuesta_dada || 'Sin respuesta'}</Texto></span>
                          <span className={cn(buttonVariants({ variant: 'outline' }), 'mt-1 justify-self-start')}><span className="group-open:hidden">Ver solución</span><span className="hidden group-open:inline">Ocultar solución</span></span>
                        </summary>
                        <div className="mx-5 grid gap-4 border-t-3 border-foreground py-5 sm:mx-6">
                          {e.visual && <Visual datos={e.visual} />}
                          <Solucion solucion={{ respuesta: e.respuesta_correcta, procedimiento: e.procedimiento, explicacion: '' }} />
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              )}
            </Tope>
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
    <section aria-label="Alerta más urgente" className="flex flex-wrap items-center gap-x-5 gap-y-4 bg-portada px-5 py-5 text-portada-texto max-lg:-mx-(--margen) lg:px-6">
      <div className="min-w-0 flex-[1_1_20rem]">
        <p className="text-[1.2rem] leading-7 font-bold">Empieza por aquí: {enMinuscula(a.motivo)}</p>
        <p className="mt-1">{a.recomendacion}</p>
      </div>
      <AccionAlerta a={a} sinFicha size="lg" className="max-sm:w-full" />
    </section>
  )
}

function SusDesempenos({ d }: { d: DatosFicha }) {
  return (
    <Panel titulo="Sus 20 desempeños" descripcion="Dominio de 0 a 20. Subrayado: nivel inicial.">
      <div className="grid gap-x-10 gap-y-6.5 lg:grid-cols-2">
        {d.competencias.map(({ codigo, dominio }) => {
          const { icono: Icono, nombre, color } = COMPETENCIAS[codigo]
          return (
            <section key={codigo}>
              <h3 className="flex items-center gap-2 pb-2 text-base font-bold [font-stretch:100%]">
                <Icono className="size-5.5 shrink-0" strokeWidth={2.4} style={{ color }} aria-hidden /><span className="flex-1">{codigo} {nombre}</span>
                <span className="text-[1.2rem] font-extrabold [font-stretch:125%]" style={{ color }}>{nota(dominio)}</span>
              </h3>
              <ul>
                {d.matriz.filter((f) => f.competencia === codigo).map((f) => (
                  <li key={f.codigo} className="grid min-h-9.5 grid-cols-[2.25rem_1fr_3.25rem] items-center gap-2.5 border-t py-1 text-[0.95rem] leading-5">
                    <strong>{f.codigo}</strong><span>{f.nombre}</span>
                    <span className={cn('grid h-7 place-items-center font-medium tabular-nums', f.nivel ? TONO_NIVEL[f.nivel] : 'text-muted-foreground')}>
                      {f.dominio === null ? '—' : nota(f.dominio)}<span className="sr-only">{f.nivel ? ` de 20, ${NIVELES[f.nivel]}` : ' Sin datos'}</span>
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
      <Empieza id={id} />
      <section aria-label="Resumen" className="grid grid-cols-2 gap-0.5 max-lg:-mx-(--margen) lg:grid-cols-4 max-lg:[&>div]:px-(--margen) [&_p:first-child]:font-semibold [&_p:first-child]:text-foreground">
        <Indicador etiqueta="Dominio promedio" valor={nota(dominios.length ? dominios.reduce((a, b) => a + b) / dominios.length : null)} detalle={`de 20, en ${plural(dominios.length, 'desempeño')}`} />
        <Indicador etiqueta="Al primer intento" valor={nota(r.ejercicios ? (100 * r.primer_intento) / r.ejercicios : null)} detalle={`${num(r.primer_intento, 0)} de ${plural(r.ejercicios, 'ejercicio')}`} />
        <Indicador etiqueta="Tiempo de estudio" valor={minutos(r.minutos)} detalle={`en ${plural(r.dias_activos, 'día')}`} />
        <Indicador etiqueta="Última conexión" valor={hace(ultima)} detalle={ultima && fecha(ultima, 'hora')} />
      </section>
      <SusDesempenos d={d} />
      <div className="grid items-start gap-5 lg:grid-cols-2"><Causas id={id} /><Observaciones d={d} /></div>

      <h2 className="mt-5 text-xl font-extrabold">Avance y exámenes</h2>
      <div className="grid gap-0.5 md:grid-cols-[auto_1fr]">
        <Panel className="flex items-center gap-5"><Anillo valor={d.progreso} etiqueta="Progreso general" /><p className="w-32 text-muted-foreground">Progreso hacia el nivel Logrado</p></Panel>
        <div className="grid grid-cols-2 gap-0.5 max-lg:-mx-(--margen) lg:grid-cols-4 max-lg:[&>div]:px-(--margen)">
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
          tabla={{ columnas: ['Competencia', 'Inicial', 'Actual', 'Final', 'Logrados'], filas: d.competencias.map((c) => [COMPETENCIAS[c.codigo].nombre, nota(c.inicial), nota(c.dominio), nota(c.final), `${c.logrados} de ${c.total}`]) }}
        >
          <MomentosCompetencias datos={d.competencias.map((c) => ({ nombre: COMPETENCIAS[c.codigo].nombre.split(' ')[0], pre: c.inicial, actual: c.dominio, pos: c.final }))} series={[SERIES.pre, SERIES.actual, SERIES.pos]} />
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

function VeinteDesempenos({ d }: { d: DatosFicha }) {
  return (
    <Panel titulo="Los veinte desempeños">
      <Tabla etiqueta="Seguimiento de los veinte desempeños" columnas={['Desempeño', 'Al empezar', 'Ahora', 'Dominio', 'Examen final', 'Ejercicios', 'Última actividad', 'Error más frecuente', 'Estado']}>
        {d.matriz.map((f) => (
          <tr key={f.codigo}>
            <th scope="row" className="text-left font-semibold" title={f.descripcion}><span className="flex items-center gap-2.5"><CodigoDesempeno codigo={f.codigo} />{f.nombre}</span></th>
            <td><Nivel nivel={f.nivel_inicial} /></td>
            <td><Nivel nivel={f.nivel} />{!f.evidencia_suficiente && f.nivel && <span className="block text-sm text-muted-foreground">preliminar</span>}</td>
            <td className="font-bold tabular-nums">{nota(f.dominio)}</td>
            <td><Nivel nivel={f.nivel_final} /></td>
            <td className="tabular-nums">{f.ejercicios}</td>
            <td className="whitespace-nowrap">{fecha(f.ultima_actividad)}</td>
            <td>{f.dificultad_identificada || '—'}</td>
            <td>{f.estado_texto}</td>
          </tr>
        ))}
      </Tabla>
    </Panel>
  )
}

function Actividad({ d }: { d: DatosFicha }) {
  return (
    <Panel titulo="Historial de actividad">
      {d.historial.length
        ? (
          <Tope filas={d.historial} n={15} todas={`Ver los ${d.historial.length} registros`}>
            {(hechos) => (
              <ol>
                {hechos.map((h, i) => (
                  <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 border-t py-3 sm:grid-cols-[minmax(0,1fr)_auto_7rem]">
                    <span>{describir(h.descripcion)}</span>
                    {h.desempeno && <CodigoDesempeno codigo={h.desempeno} className="max-sm:row-span-2" />}
                    <time dateTime={h.fecha} className="text-[0.95rem] text-muted-foreground sm:col-start-3 sm:text-right">{fecha(h.fecha, 'hora')}</time>
                  </li>
                ))}
              </ol>
            )}
          </Tope>
        )
        : <p className="text-muted-foreground">Sin actividad registrada.</p>}
    </Panel>
  )
}

function Vista({ d }: { d: DatosFicha }) {
  const e = d.estudiante
  const [asignar, setAsignar] = useState(false)
  const [apoderado, setApoderado] = useState(false)
  const [params, setParams] = useSearchParams()
  const pestana = PESTANAS.find(([v]) => v === params.get('pestana'))?.[0] ?? 'resumen'
  const { restablecer, dialogos } = useRestablecer()
  const pdf = useAccion(() => descargar(`/reportes/individual/${e.id}`))
  return (
    <>
      <Volver a="/estudiantes">Estudiantes</Volver>
      <Encabezado
        titulo={e.nombre}
        acciones={(
          <>
            <Button variant="outline" onClick={() => restablecer(e.usuario, e.nombre)}>Restablecer clave</Button>
            <Button variant="outline" disabled={pdf.isPending} onClick={() => pdf.mutate()}>{pdf.isPending ? <Girando /> : <FileDown />} Ficha en PDF</Button>
            <InformeFamilia d={d} />
            <ResumenIA ruta={`/estudiantes/${e.id}/resumen-ia`} texto="Resumen con IA" titulo={`Cómo va ${e.nombre}`} />
            <Button onClick={() => setAsignar(true)}>Asignar actividad</Button>
          </>
        )}
      >
        <div className="flex items-center gap-3 lg:max-w-160">
          <span className="max-sm:hidden"><Avatar avatar={e.avatar} /></span>
          <p>{e.codigo}, {e.seccion ?? 'sin sección'}, {e.periodo ? `periodo ${e.periodo}` : 'sin periodo'}.<span className="block text-sm">{e.institucion}. Registro: {fecha(e.registro, 'larga')}. Grupo: {e.grupo}.</span></p>
        </div>
      </Encabezado>
      <section aria-label="Apoderado" className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-semibold">{e.whatsapp_apoderado ? 'Apoderado' : 'Falta el WhatsApp del apoderado'}</p>
        {e.whatsapp_apoderado && <WhatsApp numero={e.whatsapp_apoderado} nombre={e.nombre} variant="outline" />}
        {e.whatsapp_apoderado && <MensajeIA estudiante={e.id} nombre={e.nombre} numero={e.whatsapp_apoderado} />}
        <Button variant="outline" onClick={() => setApoderado(true)}>{e.whatsapp_apoderado ? 'Cambiar número' : 'Agregar número'}</Button>
      </section>
      <Tabs value={pestana} onValueChange={(v) => setParams(v === 'resumen' ? {} : { pestana: v }, { replace: true })}>
        <div className="overflow-x-auto overflow-y-hidden max-lg:-mx-(--margen)">
          <TabsList className="w-full justify-start border-b-3 max-lg:w-max max-lg:min-w-full max-lg:px-(--margen)">{PESTANAS.map(([v, t]) => <TabsTrigger key={v} value={v} className="flex-none sm:px-5">{t}</TabsTrigger>)}</TabsList>
        </div>
        <TabsContent value="resumen" className="grid gap-5 pt-3 text-base"><ResumenFicha d={d} /></TabsContent>
        <TabsContent value="desempenos" className="pt-3 text-base"><VeinteDesempenos d={d} /></TabsContent>
        <TabsContent value="errores" className="pt-3 text-base"><Errores d={d} /></TabsContent>
        <TabsContent value="resuelve" className="pt-3 text-base"><ComoResuelve id={e.id} /></TabsContent>
        <TabsContent value="seguimiento" className="pt-3 text-base"><Seguimiento d={d} /></TabsContent>
        <TabsContent value="historial" className="pt-3 text-base"><Actividad d={d} /></TabsContent>
      </Tabs>
      {asignar && <NuevaActividad estudiante={e} alCerrar={() => setAsignar(false)} />}
      {apoderado && (
        <Editor
          titulo="WhatsApp del apoderado" descripcion="El estudiante lo registra una sola vez. Si lo dejas vacío, podrá registrarlo de nuevo desde su perfil."
          ruta={`/estudiantes/${e.id}/apoderado`} inicial={e} refresca={[`/estudiantes/${e.id}`, '/alertas', '/panel']} alCerrar={() => setApoderado(false)}
          campos={[{ clave: 'whatsapp_apoderado', etiqueta: 'Celular', ayuda: '9 dígitos, por ejemplo 987 654 321.', opcional: true }]}
        />
      )}
      {dialogos}
    </>
  )
}

export default function Ficha() {
  const { id } = useParams()
  const consulta = useDatos<DatosFicha>(`/estudiantes/${id}/ficha`)
  return <Datos consulta={consulta}>{(d) => <Vista key={d.estudiante.id} d={d} />}</Datos>
}
