import { Check, CircleAlert, Copy, MessageSquareWarning, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Editor } from '@/comun/Editor'
import { Texto } from '@/comun/Texto'
import { Volver, Campo, Detalle, Encabezado, Panel, Selector } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha } from '@/lib/formato'
import type { DatosVisual } from '@/lib/tipos'
import { BANCOS, ERRORES, ORIGENES, TIPOS_PREGUNTA, opcionesDe, type AlternativaEdicion, type Contenido, type Pregunta } from '@/lib/tiposPersonal'
import { Visual } from '@/visuales/Visual'
import { PreguntaResuelta } from './PreguntaResuelta'
import { Etiqueta, Revision, useOpcionesDesempeno } from './comunes'
import { aFilas, deFilas, type TipoDatos } from './figuras'

type Borrador = Pick<Pregunta, 'desempeno' | 'banco' | 'tipo' | 'dificultad' | 'activa' | 'contenido'>
const ALTERNATIVA: AlternativaEdicion = { texto: '', visual: null, es_correcta: false, tipo_error: 'no_identificado' }
const NUEVA: Borrador = {
  desempeno: '', banco: 'practica', tipo: 'opcion', dificultad: 1, activa: true,
  contenido: {
    enunciado: '', visual: null, respuesta: '', tolerancia: 0, unidad: '', procedimiento: [''], explicacion: '', pistas: [''], tipo_error: 'no_identificado',
    alternativas: [{ ...ALTERNATIVA, es_correcta: true }, ALTERNATIVA, ALTERNATIVA, ALTERNATIVA],
  },
}
const FIGURAS: Record<TipoDatos, string> = { tabla: 'Tabla', barras: 'Gráfico de barras', lineas: 'Gráfico de líneas' }

/** Tabla o gráfico a partir de texto pegado desde una hoja de cálculo. Las demás figuras se conservan o se quitan. */
function EditorFigura({ visual, alCambiar }: { visual: DatosVisual | null; alCambiar: (v: DatosVisual | null) => void }) {
  const editable = visual && visual.tipo in FIGURAS ? (visual.tipo as TipoDatos) : null
  const [texto, setTexto] = useState(() => (editable ? deFilas(visual!) : ''))
  const [error, setError] = useState('')
  const aplicar = (tipo: TipoDatos, t: string) => {
    setTexto(t)
    const r = aFilas(tipo, t)
    setError(typeof r === 'string' ? r : '')
    if (typeof r !== 'string') alCambiar(r)
  }
  return (
    <div className="grid gap-3">
      <Campo etiqueta="Figura">
        {(p) => (
          <Selector
            {...p} value={editable ?? (visual ? 'otra' : '')}
            onChange={(e) => {
              if (!e.target.value) { alCambiar(null); setTexto(''); setError('') } else if (e.target.value !== 'otra') aplicar(e.target.value as TipoDatos, editable ? texto : 'Día\tVentas\nLunes\t12\nMartes\t18')
            }}
          >
            <option value="">Sin figura</option>
            {Object.entries(FIGURAS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            {visual && !editable && <option value="otra">Figura original (se conserva)</option>}
          </Selector>
        )}
      </Campo>
      {editable && (
        <Campo etiqueta="Datos" error={error} ayuda="Pega las celdas desde Excel: la primera fila son los títulos y la primera columna, las categorías. También puedes separar con punto y coma.">
          {(p) => <Textarea {...p} rows={5} className="font-mono text-sm" value={texto} onChange={(e) => aplicar(editable, e.target.value)} />}
        </Campo>
      )}
    </div>
  )
}

/** Una idea por línea: se escribe y se pega como un texto corrido. */
function Lineas({ etiqueta, valores, alCambiar, error, ayuda, obligatorio }: { etiqueta: string; valores: string[]; alCambiar: (v: string[]) => void; error?: string; ayuda?: string; obligatorio?: boolean }) {
  return <Campo etiqueta={etiqueta} error={error} ayuda={ayuda}>{(x) => <Textarea {...x} rows={3} required={obligatorio} value={valores.join('\n')} onChange={(e) => alCambiar(e.target.value.split('\n'))} />}</Campo>
}

/** Al aparecer el aviso, la página va hasta él: el botón de guardar puede estar lejos. */
const alVerse = (n: HTMLElement | null) => n?.scrollIntoView({ block: 'center' })

function Formulario({ inicial, id, alCancelar }: { inicial: Borrador; id?: number; alCancelar: () => void }) {
  const admin = useUsuario().rol === 'administrador'
  const formulario = useId()
  const navegar = useNavigate()
  const desempenos = useOpcionesDesempeno()
  const [p, setP] = useState(inicial)
  const c = p.contenido
  const conAlternativas = p.tipo !== 'numerica' && (p.tipo === 'opcion' || p.tipo === 'imagen' || c.alternativas.length > 0)
  const poner = (cambio: Partial<Contenido>) => setP({ ...p, contenido: { ...c, ...cambio } })
  const alternativa = (i: number, cambio: Partial<AlternativaEdicion>) => poner({ alternativas: c.alternativas.map((a, j) => (j === i ? { ...a, ...cambio } : cambio.es_correcta ? { ...a, es_correcta: false } : a)) })
  const guardar = useAccion(() => {
    const contenido = {
      enunciado: c.enunciado, visual: c.visual, unidad: c.unidad, explicacion: c.explicacion, tipo_error: c.tipo_error, procedimiento: c.procedimiento.filter((x) => x.trim()), pistas: c.pistas.filter((x) => x.trim()), tolerancia: c.tolerancia || 0,
      respuesta: conAlternativas ? '' : c.respuesta,
      alternativas: conAlternativas ? c.alternativas.map((a) => ({ texto: a.texto, visual: a.visual, es_correcta: a.es_correcta, tipo_error: a.es_correcta ? '' : a.tipo_error })) : [],
    }
    const cuerpo = { desempeno: p.desempeno, banco: p.banco, tipo: p.tipo, dificultad: p.dificultad, activa: p.activa, contenido }
    return id ? api.patch<Pregunta>(`/preguntas/${id}`, cuerpo) : api.post<Pregunta>('/preguntas', cuerpo)
  }, {
    exito: 'Pregunta guardada', refresca: ['/preguntas', '/evaluaciones'], silenciarValidacion: true,
    alTerminar: (r) => { if (id) alCancelar(); else navegar(`/preguntas/${r.id}`, { replace: true }) },
  })
  const error = guardar.error?.campos ?? {}
  const de = (clave: string) => error[`contenido.${clave}`] ?? Object.entries(error).find(([k]) => k.startsWith(`contenido.${clave}.`))?.[1]
  const tema = desempenos.find((d) => d.valor === p.desempeno)
  const botones = (
    <>
      <Button type="button" variant="outline" onClick={alCancelar}>Cancelar</Button>
      <Button type="submit" form={formulario} disabled={guardar.isPending}>{guardar.isPending && <Girando />}{id ? 'Guardar versión nueva' : 'Crear pregunta'}</Button>
    </>
  )
  return (
    <>
      <Encabezado titulo={id ? 'Editar pregunta' : 'Crear pregunta'} acciones={botones}>
        {id ? 'Los intentos ya respondidos conservan la versión con la que se rindieron.' : 'Al guardarla quedará en el banco para tus evaluaciones y prácticas.'}
      </Encabezado>
      <form id={formulario} onSubmit={(e) => { e.preventDefault(); guardar.mutate() }} className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel className="grid gap-5">
          {guardar.error && Object.keys(error).length > 0 && <p role="alert" ref={alVerse} className="flex items-start gap-2 bg-aviso-suave p-3 font-semibold text-aviso"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />{guardar.error.message}</p>}
          <div className="grid grid-cols-2 gap-4">
            <Campo etiqueta="Desempeño" error={error.desempeno} className="max-sm:col-span-full">{(x) => <Selector {...x} required value={p.desempeno} onChange={(e) => setP({ ...p, desempeno: e.target.value })}><option value="">Elige…</option>{desempenos.map((d) => <option key={d.valor} value={d.valor}>{d.texto}</option>)}</Selector>}</Campo>
            <Campo etiqueta="Banco" error={error.banco} className="max-sm:col-span-full">{(x) => <Selector {...x} disabled={Boolean(id)} value={p.banco} onChange={(e) => setP({ ...p, banco: e.target.value })}>{Object.entries(BANCOS).filter(([b]) => admin || id || ['practica', 'evaluacion'].includes(b)).map(([b, t]) => <option key={b} value={b}>{t}</option>)}</Selector>}</Campo>
            <Campo etiqueta="Tipo" error={error.tipo}>{(x) => <Selector {...x} value={p.tipo} onChange={(e) => setP({ ...p, tipo: e.target.value, contenido: { ...c, alternativas: e.target.value === 'numerica' ? [] : c.alternativas.length ? c.alternativas : NUEVA.contenido.alternativas } })}>{Object.entries(TIPOS_PREGUNTA).map(([t, n]) => <option key={t} value={t}>{n}</option>)}</Selector>}</Campo>
            <Campo etiqueta="Dificultad" error={error.dificultad}>{(x) => <Selector {...x} value={p.dificultad} onChange={(e) => setP({ ...p, dificultad: Number(e.target.value) })}>{Object.entries(DIFICULTADES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>}</Campo>
          </div>
          <Campo etiqueta="Enunciado" error={de('enunciado')} ayuda="Las fórmulas van entre signos $: por ejemplo $\frac{3}{4}$ o $x^2$.">{(x) => <Textarea {...x} required rows={2} value={c.enunciado} onChange={(e) => poner({ enunciado: e.target.value })} />}</Campo>
          <EditorFigura visual={c.visual} alCambiar={(visual) => poner({ visual })} />
          {['grafico', 'tabla', 'problema'].includes(p.tipo) && (
            <label className="flex min-h-11 items-center gap-3"><Checkbox checked={c.alternativas.length > 0} onCheckedChange={(v) => poner({ alternativas: v === true ? NUEVA.contenido.alternativas : [] })} /> Con alternativas (si no, la respuesta es un número)</label>
          )}
          {conAlternativas
            ? (
              <fieldset className="grid gap-4">
                <legend className="mb-3 text-[0.95rem] text-muted-foreground">Marca la alternativa correcta e indica qué error revela cada una de las otras.</legend>
                {c.alternativas.map((a, i) => {
                  const letra = 'ABCDEF'[i]
                  return (
                    <div key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-x-2.5 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto]">
                      <label className="grid h-11 w-8 cursor-pointer place-items-center"><input type="radio" name="correcta" className="size-5.5 accent-ring" checked={a.es_correcta} aria-label={`La alternativa ${letra} es la correcta`} onChange={() => alternativa(i, { es_correcta: true })} /></label>
                      <Campo etiqueta={`Alternativa ${letra}`}>{(x) => <Input {...x} value={a.texto} onChange={(e) => alternativa(i, { texto: e.target.value })} />}</Campo>
                      <div className="max-sm:col-start-2 max-sm:row-start-2">
                        {a.es_correcta
                          ? <p className="flex h-11 items-center gap-2 font-bold text-exito"><Check className="size-5" aria-hidden /> Es la correcta</p>
                          : <Campo etiqueta="Error que revela">{(x) => <Selector {...x} aria-label={`Error que revela la alternativa ${letra}`} value={a.tipo_error || 'no_identificado'} onChange={(e) => alternativa(i, { tipo_error: e.target.value })}>{Object.entries(ERRORES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>}</Campo>}
                      </div>
                      <Button type="button" size="icon" variant="ghost" className="max-sm:col-start-3 max-sm:row-start-1" aria-label={`Quitar la alternativa ${letra}`} disabled={c.alternativas.length <= 2 || a.es_correcta} onClick={() => poner({ alternativas: c.alternativas.filter((_, j) => j !== i) })}><Trash2 /></Button>
                      {a.visual && <Visual datos={a.visual} className="col-span-full" />}
                    </div>
                  )
                })}
                <Detalle error={de('alternativas')} />
                <Button type="button" variant="outline" className="justify-self-start" disabled={c.alternativas.length >= 6} onClick={() => poner({ alternativas: [...c.alternativas, ALTERNATIVA] })}><Plus /> Agregar alternativa</Button>
              </fieldset>
            )
            : (
              <div className="grid gap-4 sm:grid-cols-3">
                <Campo etiqueta="Respuesta" error={de('respuesta')} ayuda="12, 3.5 o 7/2">{(x) => <Input {...x} required value={c.respuesta} onChange={(e) => poner({ respuesta: e.target.value })} />}</Campo>
                <Campo etiqueta="Unidad (opcional)" error={de('unidad')}>{(x) => <Input {...x} maxLength={20} value={c.unidad} onChange={(e) => poner({ unidad: e.target.value })} />}</Campo>
                <Campo etiqueta="Margen aceptado" error={de('tolerancia')} ayuda="0 exige el valor exacto">{(x) => <Input {...x} type="number" min={0} step="any" value={c.tolerancia} onChange={(e) => poner({ tolerancia: e.target.value })} />}</Campo>
              </div>
            )}
          <Lineas etiqueta="Procedimiento, un paso por línea" obligatorio valores={c.procedimiento} alCambiar={(procedimiento) => poner({ procedimiento })} error={de('procedimiento')} />
          <Campo etiqueta="Explicación: por qué funciona" error={de('explicacion')}>{(x) => <Textarea {...x} required rows={3} value={c.explicacion} onChange={(e) => poner({ explicacion: e.target.value })} />}</Campo>
          <Lineas etiqueta="Pistas, de la más general a la más concreta" ayuda="Una pista por línea." valores={c.pistas} alCambiar={(pistas) => poner({ pistas })} error={de('pistas')} />
          {id && <label className="flex min-h-11 items-center gap-3"><Checkbox checked={p.activa} onCheckedChange={(v) => setP({ ...p, activa: v === true })} /> Activa: puede usarse en prácticas y evaluaciones nuevas</label>}
        </Panel>
        <section aria-labelledby={`${formulario}-vista`} className="grid gap-3 xl:sticky xl:top-6">
          <h2 id={`${formulario}-vista`} className="text-xl font-extrabold tracking-tight">Así la verá el estudiante</h2>
          <div className="bg-portada px-5.5 py-5 text-portada-texto">
            {tema && <p className="text-[0.95rem] font-bold">{tema.texto.replace(' · ', ' ')}</p>}
            {c.enunciado ? <Texto className="text-[1.3rem] leading-8 font-semibold">{c.enunciado}</Texto> : <p>Escribe el enunciado.</p>}
          </div>
          {c.visual && <div className="bg-card p-4"><Visual datos={c.visual} /></div>}
          {conAlternativas && <ul className="grid gap-2">{c.alternativas.map((a, i) => <li key={i} className="flex min-h-14 items-center gap-4 border-2 border-input bg-card px-4 py-2.5"><span className="font-bold">{'ABCDEF'[i]}</span><Texto linea className="min-w-0 text-lg font-bold break-words">{a.texto}</Texto>{a.visual && <Visual datos={a.visual} className="flex-1" />}</li>)}</ul>}
        </section>
        <div className="flex flex-wrap gap-2.5 lg:hidden">{botones}</div>
      </form>
    </>
  )
}

function Vista({ p }: { p: Pregunta }) {
  const navegar = useNavigate()
  const [editar, setEditar] = useState(false)
  const [observar, setObservar] = useState(false)
  const [mejorar, setMejorar] = useState(false)
  const { tutor_ia } = useUsuario()
  const versiones = useDatos<Contenido[]>(`/preguntas/${p.id}/versiones`)
  const aprobar = useAccion(() => api.post(`/preguntas/${p.id}/revisar`, { estado: 'aprobado', nota: '' }), { exito: 'Pregunta aprobada', refresca: ['/preguntas', '/evaluaciones'] })
  const copiar = () => navegar('/preguntas/nueva', { state: { ...p, banco: p.banco === 'evaluacion' ? p.banco : 'practica', activa: true } })
  if (editar) return <Formulario inicial={p} id={p.id} alCancelar={() => setEditar(false)} />
  return (
    <>
      <Encabezado
        titulo={`Pregunta ${p.id}`}
        acciones={(
          <>
            <Button variant="outline" onClick={copiar}><Copy /> Crear mi versión</Button>
            {tutor_ia && <Button variant="outline" onClick={() => setMejorar(true)}><Sparkles /> Cambiar con IA</Button>}
            {p.propia && <Button variant="outline" onClick={() => setEditar(true)}>Editar</Button>}
            <Button variant="outline" onClick={() => setObservar(true)}><MessageSquareWarning /> Observar</Button>
            {p.estado_revision !== 'aprobado' && <Button disabled={aprobar.isPending} onClick={() => aprobar.mutate()}><Check /> Aprobar</Button>}
          </>
        )}
      >
        <p><CodigoDesempeno codigo={p.desempeno} className="mr-2" />{BANCOS[p.banco]} · {TIPOS_PREGUNTA[p.tipo]} · {DIFICULTADES[p.dificultad]} · {ORIGENES[p.origen]} <Revision estado={p.estado_revision} /> {!p.activa && <Etiqueta>Inactiva</Etiqueta>}</p>
        {p.revisado_por_nombre && <p className="mt-1 text-sm">Revisada por {p.revisado_por_nombre} el {fecha(p.fecha_revision, 'hora')}{p.nota_revision && `: ${p.nota_revision}`}</p>}
      </Encabezado>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel><div className="grid gap-5"><Texto className="text-lg font-semibold">{p.contenido.enunciado}</Texto>{p.contenido.visual && <Visual datos={p.contenido.visual} />}<PreguntaResuelta c={p.contenido} /></div></Panel>
        <Panel titulo="Versiones">
          <Datos consulta={versiones} filas={1}>{(filas) => <ol>{filas.map((v) => <li key={v.id} className="border-t"><details><summary className="cursor-pointer py-2.5">Versión {v.numero} · {fecha(v.creada, 'hora')}{v.autor && ` · ${v.autor}`}</summary><Texto className="mb-3 bg-muted p-3">{v.enunciado}</Texto></details></li>)}</ol>}</Datos>
        </Panel>
      </div>
      {mejorar && (
        <Editor<{ id: number }>
          titulo="Cambiar con IA" descripcion="Crea otra pregunta a partir de esta, que no cambia. La nueva queda pendiente para que la revises. Puede tardar un minuto." ruta={`/preguntas/${p.id}/variante`}
          inicial={{ cambio: 'situacion' }} refresca={['/preguntas']} boton="Crear pregunta" exito="Pregunta creada: revísala antes de aprobarla" alCerrar={() => setMejorar(false)} alGuardar={(r) => navegar(`/preguntas/${r.id}`)}
          campos={[{ clave: 'cambio', etiqueta: '¿Cómo la quieres?', tipo: 'lista', opciones: opcionesDe({ situacion: 'Con otra situación y otros números', facil: 'Más fácil', dificil: 'Más difícil' }) }]}
        />
      )}
      {observar && (
        <Editor
          titulo="Observar la pregunta" descripcion="Explica qué debería corregirse. Quedará marcada como observada." ruta={`/preguntas/${p.id}/revisar`} fijo={{ estado: 'observado' }} refresca={['/preguntas', '/evaluaciones']} exito="Observación registrada" alCerrar={() => setObservar(false)}
          campos={[{ clave: 'nota', etiqueta: 'Observación', tipo: 'area' }]}
        />
      )}
    </>
  )
}

export default function EditorPregunta() {
  const { id } = useParams()
  const { state } = useLocation()
  const navegar = useNavigate()
  const nueva = id === 'nueva'
  const consulta = useDatos<Pregunta>(nueva ? null : `/preguntas/${id}`)
  return (
    <>
      <Volver a="/preguntas">Banco de preguntas</Volver>
      {nueva
        ? <Formulario inicial={(state as Borrador | null) ?? NUEVA} alCancelar={() => navegar('/preguntas')} />
        : <Datos consulta={consulta}>{(p) => <Vista key={p.contenido.id} p={p} />}</Datos>}
    </>
  )
}
