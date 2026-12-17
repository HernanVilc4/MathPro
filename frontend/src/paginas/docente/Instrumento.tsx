import { ArrowDown, ArrowLeft, ArrowUp, Plus, RefreshCw, Save, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Campo, Encabezado, Panel, Selector } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { plural } from '@/lib/formato'
import type { Pagina, PreguntaPublica, Solucion as DatosSolucion } from '@/lib/tipos'
import { BANCOS, type EstadoRevision, type Evaluacion, type Pregunta } from '@/lib/tiposPersonal'
import { Visual } from '@/visuales/Visual'
import { Revision, useOpcionesDesempeno } from './comunes'

interface PreguntaInstrumento extends PreguntaPublica { orden: number; pregunta: number; desempeno: string; estado_revision: EstadoRevision; solucion: DatosSolucion }
interface Elegida { id: number; desempeno: string; enunciado: string }
const TIPOS: Record<string, string> = { docente: 'Evaluación del docente', pretest: 'Examen diagnóstico (pretest)', postest: 'Examen final (postest)', retencion: 'Examen de retención' }
const BANCOS_DE: Record<string, string[]> = { docente: ['practica', 'evaluacion'], pretest: ['pretest'], postest: ['postest'], retencion: ['retencion'] }

/** Banco filtrable para agregar preguntas al instrumento. */
function Elegir({ tipo, elegidas, agregar }: { tipo: string; elegidas: Elegida[]; agregar: (p: Elegida) => void }) {
  const bancos = BANCOS_DE[tipo]
  const [filtro, setFiltro] = useState({ banco: bancos[0], desempeno: '', buscar: '', pagina: 1 })
  const opciones = useOpcionesDesempeno()
  const consulta = useDatos<Pagina<Pregunta>>(`/preguntas${url({ ...filtro, tamano: 10 })}`, { conservar: true })
  const poner = (c: Partial<typeof filtro>) => setFiltro({ ...filtro, pagina: 1, ...c })
  return (
    <Panel titulo="Agregar preguntas">
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        {bancos.length > 1 && <Campo etiqueta="Banco">{(p) => <Selector {...p} value={filtro.banco} onChange={(e) => poner({ banco: e.target.value })}>{bancos.map((b) => <option key={b} value={b}>{BANCOS[b]}</option>)}</Selector>}</Campo>}
        <Campo etiqueta="Desempeño">{(p) => <Selector {...p} value={filtro.desempeno} onChange={(e) => poner({ desempeno: e.target.value })}><option value="">Todos</option>{opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>}</Campo>
        <Campo etiqueta="Buscar en el enunciado" className="sm:col-span-2">{(p) => <Input {...p} type="search" value={filtro.buscar} onChange={(e) => poner({ buscar: e.target.value })} />}</Campo>
      </div>
      <Datos consulta={consulta} filas={2}>
        {({ results, count }) => results.length
          ? (
            <>
              <ul className="grid gap-2">
                {results.map((p) => {
                  const ya = elegidas.some((e) => e.id === p.id)
                  return (
                    <li key={p.id} className="flex items-start gap-2.5 rounded-lg border p-3 text-sm">
                      <CodigoDesempeno codigo={p.desempeno} />
                      <details className="min-w-0 flex-1"><summary className="cursor-pointer rounded outline-none focus-visible:ring-3 focus-visible:ring-ring/50"><Texto linea>{p.contenido.enunciado}</Texto></summary>{p.contenido.visual && <Visual datos={p.contenido.visual} className="mt-3" />}</details>
                      <Button size="sm" variant="outline" disabled={ya || !p.activa} onClick={() => agregar({ id: p.id, desempeno: p.desempeno, enunciado: p.contenido.enunciado })}>{ya ? 'Agregada' : <><Plus /> Agregar</>}</Button>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-3 flex items-center justify-between text-sm">
                <Button size="sm" variant="ghost" disabled={filtro.pagina === 1} onClick={() => setFiltro({ ...filtro, pagina: filtro.pagina - 1 })}>Anterior</Button>
                {plural(count, 'pregunta')}
                <Button size="sm" variant="ghost" disabled={filtro.pagina * 10 >= count} onClick={() => setFiltro({ ...filtro, pagina: filtro.pagina + 1 })}>Siguiente</Button>
              </div>
            </>
          )
          : <Vacio titulo="Sin preguntas en este banco"><Link to="/preguntas/nueva" className="text-primary underline">Crear una pregunta</Link></Vacio>}
      </Datos>
    </Panel>
  )
}

function Formulario({ evaluacion, iniciales }: { evaluacion?: Evaluacion; iniciales: Elegida[] }) {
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
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <Panel>
        <form onSubmit={(e) => { e.preventDefault(); guardar.mutate() }} className="grid gap-4">
          {admin && !evaluacion && <Campo etiqueta="Tipo" error={errores.tipo}>{(p) => <Selector {...p} value={datos.tipo} onChange={(e) => { setDatos({ ...datos, tipo: e.target.value }); setElegidas([]) }}>{Object.entries(TIPOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>}</Campo>}
          <Campo etiqueta="Título" error={errores.titulo}>{(p) => <Input {...p} required maxLength={140} value={datos.titulo} onChange={(e) => setDatos({ ...datos, titulo: e.target.value })} />}</Campo>
          <Campo etiqueta="Instrucciones (opcional)" error={errores.instrucciones}>{(p) => <Textarea {...p} rows={3} value={datos.instrucciones} onChange={(e) => setDatos({ ...datos, instrucciones: e.target.value })} />}</Campo>
          {evaluacion && <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={datos.archivada} onChange={(e) => setDatos({ ...datos, archivada: e.target.checked })} /> Archivar: deja de ofrecerse, pero conserva los resultados</label>}
          <div>
            <h2 className="mb-2 font-medium">Preguntas elegidas ({elegidas.length})</h2>
            {errores.preguntas && <p role="alert" className="mb-2 text-sm text-destructive">{errores.preguntas}</p>}
            {elegidas.length
              ? (
                <ol className="grid gap-1.5">
                  {elegidas.map((e, i) => (
                    <li key={e.id} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                      <span className="w-6 text-right text-muted-foreground tabular-nums">{i + 1}</span><CodigoDesempeno codigo={e.desempeno} /><Texto linea className="min-w-0 flex-1 truncate">{e.enunciado}</Texto>
                      <Button type="button" size="icon-sm" variant="ghost" disabled={i === 0} aria-label={`Subir la pregunta ${i + 1}`} onClick={() => mover(i, -1)}><ArrowUp /></Button>
                      <Button type="button" size="icon-sm" variant="ghost" disabled={i === elegidas.length - 1} aria-label={`Bajar la pregunta ${i + 1}`} onClick={() => mover(i, 1)}><ArrowDown /></Button>
                      <Button type="button" size="icon-sm" variant="ghost" aria-label={`Quitar la pregunta ${i + 1}`} onClick={() => setElegidas(elegidas.filter((x) => x !== e))}><X /></Button>
                    </li>
                  ))}
                </ol>
              )
              : <p className="text-sm text-muted-foreground">Agrega preguntas desde el banco.</p>}
          </div>
          <Button type="submit" className="justify-self-start" disabled={guardar.isPending || !elegidas.length}>{guardar.isPending ? <Girando /> : <Save />} {evaluacion && cambiaron ? 'Guardar como versión nueva' : 'Guardar'}</Button>
        </form>
      </Panel>
      <Elegir key={datos.tipo} tipo={datos.tipo} elegidas={elegidas} agregar={(p) => setElegidas((l) => [...l, p])} />
    </div>
  )
}

function Existente({ e, preguntas }: { e: Evaluacion; preguntas: PreguntaInstrumento[] }) {
  const [editar, setEditar] = useState(false)
  const actualizar = useAccion(() => api.post(`/evaluaciones/${e.id}/actualizar-version`), { exito: 'Versión actualizada con la redacción vigente', refresca: ['/evaluaciones'] })
  if (editar) {
    return <><Encabezado titulo={`Editar: ${e.titulo}`} acciones={<Button variant="outline" onClick={() => setEditar(false)}>Cancelar</Button>} /><Formulario evaluacion={e} iniciales={preguntas.map((p) => ({ id: p.pregunta, desempeno: p.desempeno, enunciado: p.enunciado }))} /></>
  }
  return (
    <>
      <Encabezado
        titulo={e.titulo}
        acciones={e.editable && (
          <>
            <Button variant="outline" disabled={actualizar.isPending} onClick={() => actualizar.mutate()}><RefreshCw /> Incorporar redacción vigente</Button>
            <Button onClick={() => setEditar(true)}>Editar</Button>
          </>
        )}
      >
        {e.tipo_texto} · versión {e.version} · {e.total_preguntas} preguntas. {e.sin_aprobar > 0 && `Faltan revisar ${e.sin_aprobar}: no es un instrumento validado.`}
      </Encabezado>
      <ol className="grid gap-4">
        {preguntas.map((p) => (
          <li key={p.orden}>
            <Panel>
              <p className="mb-3 flex flex-wrap items-center gap-2 text-sm"><span className="font-heading font-medium">{p.orden}</span><CodigoDesempeno codigo={p.desempeno} /><span className="text-muted-foreground">{p.tipo_texto}</span><Revision estado={p.estado_revision} /><Link to={`/preguntas/${p.pregunta}`} className="ml-auto text-primary hover:underline">Abrir en el banco</Link></p>
              <Texto>{p.enunciado}</Texto>
              {p.visual && <Visual datos={p.visual} className="mt-4" />}
              {p.alternativas.length > 0 && <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">{p.alternativas.map((a) => <li key={a.id} className="rounded-lg border px-3 py-1.5"><Texto linea>{a.texto}</Texto>{a.visual && <Visual datos={a.visual} />}</li>)}</ul>}
              <details className="mt-3 text-sm"><summary className="cursor-pointer rounded outline-none focus-visible:ring-3 focus-visible:ring-ring/50">Ver solución</summary><div className="mt-3"><Solucion solucion={p.solucion} /></div></details>
            </Panel>
          </li>
        ))}
      </ol>
    </>
  )
}

export default function Instrumento() {
  const { id } = useParams()
  const nueva = id === 'nueva'
  const evaluacion = useDatos<Evaluacion>(nueva ? null : `/evaluaciones/${id}`)
  const preguntas = useDatos<PreguntaInstrumento[]>(nueva ? null : `/evaluaciones/${id}/preguntas`)
  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0"><Link to="/evaluaciones"><ArrowLeft /> Evaluaciones</Link></Button>
      {nueva
        ? <><Encabezado titulo="Crear evaluación">Elige preguntas del banco. Después podrás programarla para tus secciones.</Encabezado><Formulario iniciales={[]} /></>
        : <Datos consulta={evaluacion}>{(e) => <Datos consulta={preguntas}>{(ps) => <Existente key={e.version} e={e} preguntas={ps} />}</Datos>}</Datos>}
    </>
  )
}
