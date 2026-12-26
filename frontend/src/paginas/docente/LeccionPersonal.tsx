import { Check, Plus, Save, Trash2 } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Texto } from '@/comun/Texto'
import { Volver, Campo, Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno, TEMAS } from '@/comun/competencias'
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

interface Ejemplo { enunciado: string; visual?: DatosVisual | null; pasos: string[]; respuesta: string }
interface Leccion extends LeccionFila {
  unidad_titulo: string; objetivo: string; explicacion: string; ejemplos_cotidianos: string; visuales: { titulo: string; texto: string; visual: DatosVisual }[]
  simulador: string; resumen: string; repaso: string; ejemplos: Ejemplo[]; revisado_por_nombre: string | null; fecha_revision: string | null; nota_revision: string
}
const TEXTOS = [['explicacion', 'Explicación'], ['ejemplos_cotidianos', 'En la vida diaria'], ['resumen', 'Resumen'], ['repaso', 'Repaso']] as const
const REVISAR = ['Los cálculos son correctos', 'El lenguaje es claro para el grado', 'Los ejemplos son de su entorno', 'Responde al desempeño']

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
      <p className="bg-aviso-suave p-3 font-semibold text-aviso">Al guardar cambios de contenido, la lección vuelve a «Pendiente de revisión».</p>
      <Campo etiqueta="Título" error={error.titulo}>{(p) => <Input {...p} required value={d.titulo} onChange={(e) => setD({ ...d, titulo: e.target.value })} />}</Campo>
      {TEXTOS.map(([c, t]) => <Campo key={c} etiqueta={t} error={error[c]} ayuda={c === 'explicacion' ? 'Las fórmulas van entre signos $ y las negritas entre **dobles asteriscos**.' : undefined}>{(p) => <Textarea {...p} rows={c === 'explicacion' ? 10 : 5} value={d[c]} onChange={(e) => setD({ ...d, [c]: e.target.value })} />}</Campo>)}
      {ejemplos.map((e, i) => (
        <fieldset key={i} className="grid gap-3 border-2 border-border p-4">
          <legend className="px-1 font-bold">Ejemplo resuelto {i + 1}</legend>
          <Campo etiqueta="Enunciado" error={error[`ejemplos.${i}.enunciado`]}>{(p) => <Textarea {...p} required rows={2} value={e.enunciado} onChange={(x) => ejemplo(i, { enunciado: x.target.value })} />}</Campo>
          <Campo etiqueta="Pasos, uno por línea" ayuda="Empieza cada uno con lo que se hace, en negrita, y sigue con la cuenta y el porqué: **Suma las partes.** 3 + 2 = 5, porque…" error={error[`ejemplos.${i}.pasos`]}>{(p) => <Textarea {...p} required rows={12} value={e.pasos.join('\n')} onChange={(x) => ejemplo(i, { pasos: x.target.value.split('\n') })} />}</Campo>
          <Campo etiqueta="Respuesta" error={error[`ejemplos.${i}.respuesta`]}>{(p) => <Input {...p} required value={e.respuesta} onChange={(x) => ejemplo(i, { respuesta: x.target.value })} />}</Campo>
          <Button type="button" variant="ghost" className="justify-self-start" onClick={() => setEjemplos(ejemplos.filter((_, j) => j !== i))}><Trash2 /> Quitar ejemplo</Button>
        </fieldset>
      ))}
      <Button type="button" variant="outline" className="justify-self-start" onClick={() => setEjemplos([...ejemplos, { enunciado: '', pasos: [''], respuesta: '' }])}><Plus /> Agregar ejemplo</Button>
      <label className="flex min-h-11 items-center gap-3"><Checkbox checked={d.publicada} onCheckedChange={(v) => setD({ ...d, publicada: v === true })} /> Publicada: visible para los estudiantes</label>
      {guardar.error && Object.keys(error).length > 0 && <p role="alert" className="font-semibold text-aviso">{guardar.error.message}</p>}
      <div className="flex gap-2"><Button type="submit" disabled={guardar.isPending}>{guardar.isPending ? <Girando /> : <Save />} Guardar</Button><Button type="button" variant="outline" onClick={alTerminar}>Cancelar</Button></div>
    </form>
  )
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="grid gap-2 border-t py-5 first:border-0 first:pt-0 last:pb-0"><h2 className="text-xl leading-7 font-extrabold tracking-tight">{titulo}</h2>{children}</section>
}

function Vista({ l }: { l: Leccion }) {
  const admin = useUsuario().rol === 'administrador'
  const [editar, setEditar] = useState(false)
  const [nota, setNota] = useState('')
  const formulario = useId()
  const aprobada = l.estado_revision === 'aprobado'
  const aprobar = useAccion(() => api.post(`/lecciones/${l.id}/revisar`, { estado: 'aprobado' }), { exito: 'Lección aprobada', refresca: ['/lecciones'] })
  const observar = useAccion(() => api.post(`/lecciones/${l.id}/revisar`, { estado: 'observado', nota }), { exito: 'Observación registrada', refresca: ['/lecciones'], silenciarValidacion: true, alTerminar: () => setNota('') })
  const simulador = CATALOGO.find((s) => s.id === l.simulador)
  return (
    <>
      <Encabezado
        titulo={l.titulo}
        acciones={!editar && (
          <>
            {admin && <Button variant="outline" onClick={() => setEditar(true)}>Editar</Button>}
            <Button type="submit" form={formulario} variant="outline" disabled={observar.isPending}>Observar</Button>
            {!aprobada && <Button disabled={aprobar.isPending} onClick={() => aprobar.mutate()}><Check /> Aprobar</Button>}
          </>
        )}
      >
        <p><CodigoDesempeno codigo={l.desempeno} className="mr-2" />{TEMAS[l.desempeno]?.nombre}. {l.es_alternativa ? 'Lección alternativa' : 'Lección principal'}. <Revision estado={l.estado_revision} /></p>
        {l.revisado_por_nombre && <p className="mt-1 text-[0.95rem]">Revisada por {l.revisado_por_nombre} el {fecha(l.fecha_revision, 'hora')}{l.nota_revision && `: ${l.nota_revision}`}</p>}
      </Encabezado>
      {editar
        ? <Panel><Edicion l={l} alTerminar={() => setEditar(false)} /></Panel>
        : (
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <Panel>
              <Seccion titulo="Objetivo"><Texto>{l.objetivo}</Texto></Seccion>
              {TEXTOS.slice(0, 2).map(([c, t]) => <Seccion key={c} titulo={t}><Texto>{l[c]}</Texto></Seccion>)}
              <Seccion titulo="Representaciones"><div className="grid grid-cols-[repeat(auto-fit,minmax(min(19rem,100%),1fr))] gap-6">{l.visuales.map((v) => <div key={v.titulo} className="grid min-w-0 content-start gap-2"><h3 className="font-sans font-bold [font-stretch:100%]"><Texto linea>{v.titulo}</Texto></h3><Visual datos={v.visual} /><Texto>{v.texto}</Texto></div>)}</div></Seccion>
              <Seccion titulo="Ejemplos resueltos"><ol className="grid gap-6">{l.ejemplos.map((e, i) => <li key={i}><Texto>{e.enunciado}</Texto>{e.visual && <Visual datos={e.visual} className="mt-2.5 justify-items-start" />}<ol className="my-2.5 grid list-decimal gap-1.5 pl-6">{e.pasos.map((p, j) => <li key={j}><Texto linea>{p}</Texto></li>)}</ol><Texto>{`**Respuesta:** ${e.respuesta}`}</Texto></li>)}</ol></Seccion>
              {simulador && <Seccion titulo={`Laboratorio: ${simulador.titulo}`}><p>{simulador.resumen}</p></Seccion>}
              {TEXTOS.slice(2).map(([c, t]) => <Seccion key={c} titulo={t}><Texto>{l[c]}</Texto></Seccion>)}
            </Panel>
            <Panel titulo={aprobada ? 'Observar la lección' : 'Antes de aprobar'} className="xl:sticky xl:top-6">
              {!aprobada && (
                <>
                  <ul>{REVISAR.map((t) => <li key={t} className="border-t"><label className="flex min-h-13 items-center gap-3 py-2"><Checkbox />{t}</label></li>)}</ul>
                  <p className="mb-5 text-sm text-muted-foreground">Es una guía para ti: las marcas no se guardan.</p>
                </>
              )}
              <form id={formulario} className="grid gap-3" onSubmit={(e) => { e.preventDefault(); observar.mutate() }}>
                <Campo etiqueta="Observación" error={observar.error?.campos.nota} ayuda="Explica qué debería corregirse.">{(p) => <Textarea {...p} required rows={3} value={nota} onChange={(e) => setNota(e.target.value)} />}</Campo>
                <Button type="submit" variant="outline" className="justify-self-start xl:hidden" disabled={observar.isPending}>Registrar observación</Button>
              </form>
            </Panel>
          </div>
        )}
    </>
  )
}

export default function LeccionPersonal() {
  const { id } = useParams()
  const consulta = useDatos<Leccion>(`/lecciones/${id}`)
  return (
    <>
      <Volver a="/contenidos">Lecciones y materiales</Volver>
      <Datos consulta={consulta}>{(l) => <Vista l={l} />}</Datos>
    </>
  )
}
