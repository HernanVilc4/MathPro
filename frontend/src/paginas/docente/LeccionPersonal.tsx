import { ArrowLeft, CheckCheck, MessageSquareWarning, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Editor } from '@/comun/Editor'
import { Texto } from '@/comun/Texto'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { CATALOGO } from '@/laboratorio/catalogo'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha } from '@/lib/formato'
import type { DatosVisual } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'
import type { LeccionFila } from './Contenidos'
import { Revision } from './comunes'

interface Ejemplo { enunciado: string; pasos: string[]; respuesta: string }
interface Leccion extends LeccionFila {
  unidad_titulo: string; objetivo: string; explicacion: string; ejemplos_cotidianos: string; visuales: { titulo: string; texto: string; visual: DatosVisual }[]
  simulador: string; resumen: string; repaso: string; ejemplos: Ejemplo[]; revisado_por_nombre: string | null; fecha_revision: string | null; nota_revision: string
}
const TEXTOS = [['explicacion', 'Explicación'], ['ejemplos_cotidianos', 'En la vida diaria'], ['resumen', 'Resumen'], ['repaso', 'Repaso']] as const

function Edicion({ l, alTerminar }: { l: Leccion; alTerminar: () => void }) {
  const [d, setD] = useState({ titulo: l.titulo, explicacion: l.explicacion, ejemplos_cotidianos: l.ejemplos_cotidianos, resumen: l.resumen, repaso: l.repaso, publicada: l.publicada })
  const [ejemplos, setEjemplos] = useState(l.ejemplos)
  const guardar = useAccion(() => {
    const limpios = ejemplos.map((e) => ({ ...e, pasos: e.pasos.filter((p) => p.trim()) }))
    // Publicar o retirar no cambia el contenido, así que conserva la aprobación.
    const cambio = Object.fromEntries(Object.entries(d).filter(([c, v]) => v !== l[c as keyof typeof d]))
    return api.patch(`/lecciones/${l.id}`, { ...cambio, ...(JSON.stringify(limpios) !== JSON.stringify(l.ejemplos) && { ejemplos: limpios }) })
  }, { exito: 'Lección guardada', refresca: ['/lecciones'], silenciarValidacion: true, alTerminar })
  const error = guardar.error?.campos ?? {}
  const ejemplo = (i: number, cambio: Partial<Ejemplo>) => setEjemplos(ejemplos.map((e, j) => (j === i ? { ...e, ...cambio } : e)))
  return (
    <form onSubmit={(e) => { e.preventDefault(); guardar.mutate() }} className="grid gap-5">
      <p className="rounded-lg bg-aviso-suave p-3 text-sm text-aviso">Al guardar cambios de contenido, la lección vuelve a «Pendiente de revisión».</p>
      <Campo etiqueta="Título" error={error.titulo}>{(p) => <Input {...p} required value={d.titulo} onChange={(e) => setD({ ...d, titulo: e.target.value })} />}</Campo>
      {TEXTOS.map(([c, t]) => <Campo key={c} etiqueta={t} error={error[c]} ayuda={c === 'explicacion' ? 'Las fórmulas van entre signos $ y las negritas entre **dobles asteriscos**.' : undefined}>{(p) => <Textarea {...p} rows={c === 'explicacion' ? 10 : 5} value={d[c]} onChange={(e) => setD({ ...d, [c]: e.target.value })} />}</Campo>)}
      {ejemplos.map((e, i) => (
        <fieldset key={i} className="grid gap-3 rounded-lg border p-4">
          <legend className="px-1 font-medium">Ejemplo resuelto {i + 1}</legend>
          <Campo etiqueta="Enunciado" error={error[`ejemplos.${i}.enunciado`]}>{(p) => <Textarea {...p} required rows={2} value={e.enunciado} onChange={(x) => ejemplo(i, { enunciado: x.target.value })} />}</Campo>
          <Campo etiqueta="Pasos, uno por línea" error={error[`ejemplos.${i}.pasos`]}>{(p) => <Textarea {...p} required rows={5} value={e.pasos.join('\n')} onChange={(x) => ejemplo(i, { pasos: x.target.value.split('\n') })} />}</Campo>
          <Campo etiqueta="Respuesta" error={error[`ejemplos.${i}.respuesta`]}>{(p) => <Input {...p} required value={e.respuesta} onChange={(x) => ejemplo(i, { respuesta: x.target.value })} />}</Campo>
          <Button type="button" size="sm" variant="ghost" className="justify-self-start" onClick={() => setEjemplos(ejemplos.filter((_, j) => j !== i))}><Trash2 /> Quitar ejemplo</Button>
        </fieldset>
      ))}
      <Button type="button" variant="outline" className="justify-self-start" onClick={() => setEjemplos([...ejemplos, { enunciado: '', pasos: [''], respuesta: '' }])}><Plus /> Agregar ejemplo</Button>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={d.publicada} onChange={(e) => setD({ ...d, publicada: e.target.checked })} /> Publicada: visible para los estudiantes</label>
      {guardar.error && Object.keys(error).length > 0 && <p role="alert" className="text-sm text-destructive">{guardar.error.message}</p>}
      <div className="flex gap-2"><Button type="submit" disabled={guardar.isPending}>{guardar.isPending ? <Girando /> : <Save />} Guardar</Button><Button type="button" variant="outline" onClick={alTerminar}>Cancelar</Button></div>
    </form>
  )
}

function Vista({ l }: { l: Leccion }) {
  const admin = useUsuario().rol === 'administrador'
  const [editar, setEditar] = useState(false)
  const [observar, setObservar] = useState(false)
  const aprobar = useAccion(() => api.post(`/lecciones/${l.id}/revisar`, { estado: 'aprobado' }), { exito: 'Lección aprobada', refresca: ['/lecciones'] })
  const simulador = CATALOGO.find((s) => s.id === l.simulador)
  return (
    <>
      <Encabezado
        titulo={l.titulo}
        acciones={!editar && (
          <>
            {admin && <Button variant="outline" onClick={() => setEditar(true)}><Pencil /> Editar</Button>}
            <Button variant="outline" onClick={() => setObservar(true)}><MessageSquareWarning /> Observar</Button>
            {l.estado_revision !== 'aprobado' && <Button disabled={aprobar.isPending} onClick={() => aprobar.mutate()}><CheckCheck /> Aprobar</Button>}
          </>
        )}
      >
        <p className="flex flex-wrap items-center gap-2"><CodigoDesempeno codigo={l.desempeno} />{l.es_alternativa ? 'Lección alternativa' : 'Lección principal'}<Revision estado={l.estado_revision} /></p>
        {l.revisado_por_nombre && <p className="mt-1 text-sm">Revisada por {l.revisado_por_nombre} el {fecha(l.fecha_revision, 'hora')}{l.nota_revision && `: ${l.nota_revision}`}</p>}
      </Encabezado>
      {editar
        ? <Panel><Edicion l={l} alTerminar={() => setEditar(false)} /></Panel>
        : (
          <div className="grid gap-6">
            <Panel titulo="Objetivo"><Texto>{l.objetivo}</Texto></Panel>
            {TEXTOS.slice(0, 2).map(([c, t]) => <Panel key={c} titulo={t}><Texto className="max-w-prose">{l[c]}</Texto></Panel>)}
            <Panel titulo="Representaciones"><div className="grid gap-6 md:grid-cols-2">{l.visuales.map((v) => <div key={v.titulo} className="grid content-start gap-2"><h3 className="font-medium"><Texto linea>{v.titulo}</Texto></h3><Visual datos={v.visual} /><Texto className="text-sm text-muted-foreground">{v.texto}</Texto></div>)}</div></Panel>
            <Panel titulo="Ejemplos resueltos"><ol className="grid gap-5">{l.ejemplos.map((e, i) => <li key={i}><Texto className="font-medium">{e.enunciado}</Texto><ol className="mt-2 grid list-decimal gap-1 pl-5">{e.pasos.map((p, j) => <li key={j}><Texto linea>{p}</Texto></li>)}</ol><Texto className="mt-2">{`**Respuesta:** ${e.respuesta}`}</Texto></li>)}</ol></Panel>
            {simulador && <Panel titulo={`Laboratorio: ${simulador.titulo}`}><p>{simulador.resumen}</p></Panel>}
            {TEXTOS.slice(2).map(([c, t]) => <Panel key={c} titulo={t}><Texto className="max-w-prose">{l[c]}</Texto></Panel>)}
          </div>
        )}
      {observar && <Editor titulo="Observar la lección" descripcion="Explica qué debería corregirse." ruta={`/lecciones/${l.id}/revisar`} fijo={{ estado: 'observado' }} campos={[{ clave: 'nota', etiqueta: 'Observación', tipo: 'area' }]} refresca={['/lecciones']} exito="Observación registrada" alCerrar={() => setObservar(false)} />}
    </>
  )
}

export default function LeccionPersonal() {
  const { id } = useParams()
  const consulta = useDatos<Leccion>(`/lecciones/${id}`)
  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0"><Link to="/contenidos"><ArrowLeft /> Lecciones y materiales</Link></Button>
      <Datos consulta={consulta}>{(l) => <Vista l={l} />}</Datos>
    </>
  )
}
