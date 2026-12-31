import { ArrowDown, ArrowUp } from 'lucide-react'
import { useId, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Volver, Campo, Encabezado, Panel, Selector } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS, CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, plural } from '@/lib/formato'
import type { Pagina, PreguntaPublica, Solucion as DatosSolucion } from '@/lib/tipos'
import { BANCOS, type EstadoRevision, type Evaluacion, type Pregunta } from '@/lib/tiposPersonal'
import { Visual } from '@/visuales/Visual'
import { Revision, useOpcionesDesempeno } from './comunes'

export interface PreguntaInstrumento extends PreguntaPublica { orden: number; pregunta: number; desempeno: string; estado_revision: EstadoRevision; solucion: DatosSolucion }
interface Elegida { id: number; desempeno: string; enunciado: string; dificultad?: number }
const TIPOS: Record<string, string> = { docente: 'Evaluación del docente', pretest: 'Examen diagnóstico (pretest)', postest: 'Examen final (postest)', retencion: 'Examen de retención' }
const BANCOS_DE: Record<string, string[]> = { docente: ['practica', 'evaluacion'], pretest: ['pretest'], postest: ['postest'], retencion: ['retencion'] }

/** Banco filtrable para agregar preguntas al instrumento. */
function Elegir({ tipo, elegidas, agregar }: { tipo: string; elegidas: Elegida[]; agregar: (p: Elegida) => void }) {
  const bancos = BANCOS_DE[tipo]
  const [filtro, setFiltro] = useState({ banco: bancos[0], tema: '', buscar: '', pagina: 1 })
  const { banco, tema, buscar, pagina } = filtro
  const opciones = useOpcionesDesempeno()
  const consulta = useDatos<Pagina<Pregunta>>(`/preguntas${url({ banco, buscar, pagina, tamano: 10, [tema.includes('.') ? 'desempeno' : 'competencia']: tema })}`, { conservar: true })
  const poner = (c: Partial<typeof filtro>) => setFiltro({ ...filtro, pagina: 1, ...c })
  return (
    <Panel titulo="Agregar del banco">
      <div className="mb-3.5 grid gap-3.5">
        {bancos.length > 1 && <Campo etiqueta="Banco">{(p) => <Selector {...p} value={banco} onChange={(e) => poner({ banco: e.target.value })}>{bancos.map((b) => <option key={b} value={b}>{BANCOS[b]}</option>)}</Selector>}</Campo>}
        <Campo etiqueta="Desempeño">
          {(p) => (
            <Selector {...p} value={tema} onChange={(e) => poner({ tema: e.target.value })}>
              <option value="">Todos</option>
              {CODIGOS.map((c) => (
                <optgroup key={c} label={`${c} ${COMPETENCIAS[c].nombre}`}>
                  <option value={c}>{c} {COMPETENCIAS[c].nombre}, todos</option>
                  {opciones.filter((o) => String(o.valor).startsWith(c)).map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
                </optgroup>
              ))}
            </Selector>
          )}
        </Campo>
        <Campo etiqueta="Buscar">{(p) => <Input {...p} type="search" placeholder="Tema, código o palabras" value={buscar} onChange={(e) => poner({ buscar: e.target.value })} />}</Campo>
      </div>
      <Datos consulta={consulta} filas={2}>
        {({ results, count }) => results.length
          ? (
            <>
              <ul>
                {results.map((p) => {
                  const ya = elegidas.some((e) => e.id === p.id)
                  return (
                    <li key={p.id} className="border-t-[1.5px] py-3">
                      {p.contenido.visual
                        ? <details><summary className="cursor-pointer"><Texto linea>{p.contenido.enunciado}</Texto></summary><Visual datos={p.contenido.visual} className="mt-3" /></details>
                        : <Texto>{p.contenido.enunciado}</Texto>}
                      <div className="mt-2 flex items-center gap-3 text-[0.95rem]">
                        <CodigoDesempeno codigo={p.desempeno} />{DIFICULTADES[p.dificultad]}
                        <Button variant="outline" className="ml-auto px-3.5" disabled={ya || !p.activa} onClick={() => agregar({ id: p.id, desempeno: p.desempeno, enunciado: p.contenido.enunciado, dificultad: p.dificultad })}>{ya ? 'Agregada' : 'Agregar'}</Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t-[1.5px] pt-3.5 text-[0.95rem]">
                {plural(count, 'pregunta')}
                <span className="flex gap-2">
                  <Button variant="outline" className="px-3.5" disabled={pagina === 1} onClick={() => setFiltro({ ...filtro, pagina: pagina - 1 })}>Anterior</Button>
                  <Button variant="outline" className="px-3.5" disabled={pagina * 10 >= count} onClick={() => setFiltro({ ...filtro, pagina: pagina + 1 })}>Siguiente</Button>
                </span>
              </div>
            </>
          )
          : <Vacio titulo="Sin preguntas en este banco"><Link to="/preguntas/nueva" className="underline">Crear una pregunta</Link></Vacio>}
      </Datos>
    </Panel>
  )
}

function Formulario({ evaluacion, iniciales = [], cancelar }: { evaluacion?: Evaluacion; iniciales?: Elegida[]; cancelar: () => void }) {
  const formulario = useId()
  const admin = useUsuario().rol === 'administrador'
  const navegar = useNavigate()
  const [datos, setDatos] = useState({ tipo: evaluacion?.tipo ?? 'docente', titulo: evaluacion?.titulo ?? '', instrucciones: evaluacion?.instrucciones ?? '', archivada: evaluacion?.archivada ?? false })
  const [elegidas, setElegidas] = useState(iniciales)
  const cambiaron = elegidas.map((e) => e.id).join() !== iniciales.map((e) => e.id).join()
  const guardar = useAccion(
    () => {
      const cuerpo = { ...datos, ...(cambiaron && { preguntas: elegidas.map((e) => e.id) }) }
      return evaluacion ? api.patch<Evaluacion>(`/evaluaciones/${evaluacion.id}`, cuerpo) : api.post<Evaluacion>('/evaluaciones', { ...cuerpo, preguntas: elegidas.map((e) => e.id) })
    },
    { exito: 'Evaluación guardada', refresca: ['/evaluaciones'], silenciarValidacion: true, alTerminar: (e) => navegar(evaluacion ? '/evaluaciones' : `/evaluaciones/${e.id}`) },
  )
  const errores = guardar.error?.campos ?? {}
  const mover = (i: number, salto: number) => setElegidas((l) => { const n = [...l]; [n[i], n[i + salto]] = [n[i + salto], n[i]]; return n })
  return (
    <>
      <Encabezado
        titulo={evaluacion?.titulo ?? 'Crear evaluación'}
        acciones={(
          <>
            <Button variant="outline" onClick={cancelar}>Cancelar</Button>
            <Button type="submit" form={formulario} disabled={guardar.isPending || !elegidas.length}>{guardar.isPending && <Girando />} {evaluacion && cambiaron ? 'Guardar como versión nueva' : 'Guardar evaluación'}</Button>
          </>
        )}
      >
        Elige preguntas del banco y ordénalas. Después la programas para tu sección.
      </Encabezado>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
        <Panel>
          <form id={formulario} onSubmit={(e) => { e.preventDefault(); guardar.mutate() }} className="flex flex-wrap gap-x-3 gap-y-3.5">
            <Campo etiqueta="Título" error={errores.titulo} className="flex-[2_1_14rem]">{(p) => <Input {...p} required maxLength={140} value={datos.titulo} onChange={(e) => setDatos({ ...datos, titulo: e.target.value })} />}</Campo>
            {admin && !evaluacion && <Campo etiqueta="Tipo" error={errores.tipo} className="flex-[1_1_10rem]">{(p) => <Selector {...p} value={datos.tipo} onChange={(e) => { setDatos({ ...datos, tipo: e.target.value }); setElegidas([]) }}>{Object.entries(TIPOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>}</Campo>}
            <Campo etiqueta="Instrucciones (opcional)" error={errores.instrucciones} className="basis-full">{(p) => <Textarea {...p} rows={2} value={datos.instrucciones} onChange={(e) => setDatos({ ...datos, instrucciones: e.target.value })} />}</Campo>
            {evaluacion && <Label className="min-h-11 gap-2.5 leading-6 font-normal"><Checkbox checked={datos.archivada} onCheckedChange={(v) => setDatos({ ...datos, archivada: v === true })} /> Archivar: deja de ofrecerse, pero conserva los resultados</Label>}
          </form>
          <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-xl leading-7 font-extrabold tracking-tight">Preguntas elegidas: {elegidas.length}</h2>
            {elegidas.length > 1 && <span className="text-[0.95rem]">Ordénalas con las flechas</span>}
          </div>
          {errores.preguntas && <p role="alert" className="mb-3 bg-aviso-suave p-3 text-aviso">{errores.preguntas}</p>}
          {elegidas.length
            ? (
              <ol>
                {elegidas.map((e, i) => (
                  <li key={e.id} className="grid grid-cols-[1.9rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 border-t-[1.5px] py-3 last:pb-0 sm:grid-cols-[1.9rem_minmax(0,1fr)_auto]">
                    <strong className="font-heading text-lg [font-stretch:125%] tabular-nums">{i + 1}</strong>
                    <div>
                      <Texto className="leading-snug font-semibold">{e.enunciado}</Texto>
                      <p className="mt-1 flex items-center gap-3 text-[0.95rem]"><CodigoDesempeno codigo={e.desempeno} />{e.dificultad && DIFICULTADES[e.dificultad]}</p>
                    </div>
                    <div className="flex gap-1 max-sm:col-start-2">
                      <Button size="icon" variant="ghost" className="disabled:invisible" disabled={i === 0} aria-label={`Subir la pregunta ${i + 1}`} onClick={() => mover(i, -1)}><ArrowUp /></Button>
                      <Button size="icon" variant="ghost" className="disabled:invisible" disabled={i === elegidas.length - 1} aria-label={`Bajar la pregunta ${i + 1}`} onClick={() => mover(i, 1)}><ArrowDown /></Button>
                      <Button variant="outline" className="px-3.5 max-sm:order-first sm:ml-1" aria-label={`Quitar la pregunta ${i + 1}`} onClick={() => setElegidas(elegidas.filter((x) => x !== e))}>Quitar</Button>
                    </div>
                  </li>
                ))}
              </ol>
            )
            : <p className="border-t-[1.5px] pt-3 text-muted-foreground">Agrega preguntas desde el banco.</p>}
        </Panel>
        <Elegir key={datos.tipo} tipo={datos.tipo} elegidas={elegidas} agregar={(p) => setElegidas((l) => [...l, p])} />
      </div>
    </>
  )
}

/** La pregunta como la verá el estudiante, con su solución plegada. */
export function Enunciado({ p }: { p: PreguntaInstrumento }) {
  return (
    <>
      <Texto className="max-w-3xl">{p.enunciado}</Texto>
      {p.visual && <Visual datos={p.visual} className="mt-4" />}
      {p.alternativas.length > 0 && <ul className="mt-3 grid gap-2 sm:grid-cols-2">{p.alternativas.map((a) => <li key={a.id} className="border-[1.5px] px-3 py-2"><Texto linea>{a.texto}</Texto>{a.visual && <Visual datos={a.visual} />}</li>)}</ul>}
      <details className="mt-1"><summary className="w-fit cursor-pointer py-2.5 font-semibold">Ver solución</summary><Solucion solucion={p.solucion} /></details>
    </>
  )
}

function Existente({ e, preguntas }: { e: Evaluacion; preguntas: PreguntaInstrumento[] }) {
  const [editar, setEditar] = useState(Boolean(useLocation().state?.editar) && e.editable)
  const actualizar = useAccion(() => api.post(`/evaluaciones/${e.id}/actualizar-version`), { exito: 'Versión actualizada con la redacción vigente', refresca: ['/evaluaciones'] })
  if (editar) {
    return <Formulario evaluacion={e} iniciales={preguntas.map((p) => ({ id: p.pregunta, desempeno: p.desempeno, enunciado: p.enunciado }))} cancelar={() => setEditar(false)} />
  }
  return (
    <>
      <Encabezado
        titulo={e.titulo}
        acciones={e.editable && (
          <>
            <Button variant="outline" disabled={actualizar.isPending} onClick={() => actualizar.mutate()}>Incorporar redacción vigente</Button>
            <Button onClick={() => setEditar(true)}>Editar</Button>
          </>
        )}
      >
        {e.tipo_texto} · versión {e.version} · {e.total_preguntas} preguntas. {e.sin_aprobar > 0 && `Faltan revisar ${e.sin_aprobar}: no es un instrumento validado.`}
      </Encabezado>
      <Panel>
        <ol>
          {preguntas.map((p) => (
            <li key={p.orden} className="border-t-[1.5px] py-5 first:border-t-0 first:pt-0 last:pb-0">
              <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.95rem]"><strong className="min-w-7 font-heading text-lg [font-stretch:125%]">{p.orden}</strong><CodigoDesempeno codigo={p.desempeno} />{p.tipo_texto}<Revision estado={p.estado_revision} /><Link to={`/preguntas/${p.pregunta}`} className="py-2.5 underline sm:ml-auto">Abrir en el banco</Link></div>
              <Enunciado p={p} />
            </li>
          ))}
        </ol>
      </Panel>
    </>
  )
}

export default function Instrumento() {
  const { id } = useParams()
  const navegar = useNavigate()
  const nueva = id === 'nueva'
  const evaluacion = useDatos<Evaluacion>(nueva ? null : `/evaluaciones/${id}`)
  const preguntas = useDatos<PreguntaInstrumento[]>(nueva ? null : `/evaluaciones/${id}/preguntas`)
  return (
    <>
      <Volver a="/evaluaciones">Evaluaciones</Volver>
      {nueva
        ? <Formulario cancelar={() => navegar('/evaluaciones')} />
        : <Datos consulta={evaluacion}>{(e) => <Datos consulta={preguntas}>{(ps) => <Existente key={e.version} e={e} preguntas={ps} />}</Datos>}</Datos>}
    </>
  )
}
