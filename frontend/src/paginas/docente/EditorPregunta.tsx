import { ArrowLeft, CheckCheck, Copy, MessageSquareWarning, Plus, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Editor } from '@/comun/Editor'
import { Texto } from '@/comun/Texto'
import { Campo, Encabezado, Panel, Selector } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha } from '@/lib/formato'
import type { DatosVisual } from '@/lib/tipos'
import { BANCOS, ERRORES, ORIGENES, TIPOS_PREGUNTA, type AlternativaEdicion, type Contenido, type Pregunta } from '@/lib/tiposPersonal'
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
      {visual && !error && <Visual datos={visual} />}
    </div>
  )
}

function Lista({ etiqueta, boton, valores, alCambiar, error, minimo = 0 }: { etiqueta: string; boton: string; valores: string[]; alCambiar: (v: string[]) => void; error?: string; minimo?: number }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1.5 text-sm font-medium">{etiqueta}</legend>
      {valores.map((v, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="w-5 pt-2 text-right text-sm text-muted-foreground">{i + 1}</span>
          <Textarea rows={2} aria-label={`${etiqueta} ${i + 1}`} value={v} onChange={(e) => alCambiar(valores.map((x, j) => (j === i ? e.target.value : x)))} />
          <Button type="button" size="icon" variant="ghost" aria-label={`Quitar ${i + 1}`} disabled={valores.length <= minimo} onClick={() => alCambiar(valores.filter((_, j) => j !== i))}><Trash2 /></Button>
        </div>
      ))}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="button" size="sm" variant="outline" className="justify-self-start" onClick={() => alCambiar([...valores, ''])}><Plus /> {boton}</Button>
    </fieldset>
  )
}

function Formulario({ inicial, id, alCancelar }: { inicial: Borrador; id?: number; alCancelar: () => void }) {
  const admin = useUsuario().rol === 'administrador'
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
  return (
    <form onSubmit={(e) => { e.preventDefault(); guardar.mutate() }} className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Panel className="grid gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Desempeño" error={error.desempeno}>{(x) => <Selector {...x} required value={p.desempeno} onChange={(e) => setP({ ...p, desempeno: e.target.value })}><option value="">Elige…</option>{desempenos.map((d) => <option key={d.valor} value={d.valor}>{d.texto}</option>)}</Selector>}</Campo>
          <Campo etiqueta="Banco" error={error.banco}>{(x) => <Selector {...x} disabled={Boolean(id)} value={p.banco} onChange={(e) => setP({ ...p, banco: e.target.value })}>{Object.entries(BANCOS).filter(([b]) => admin || id || ['practica', 'evaluacion'].includes(b)).map(([b, t]) => <option key={b} value={b}>{t}</option>)}</Selector>}</Campo>
          <Campo etiqueta="Tipo" error={error.tipo}>{(x) => <Selector {...x} value={p.tipo} onChange={(e) => setP({ ...p, tipo: e.target.value, contenido: { ...c, alternativas: e.target.value === 'numerica' ? [] : c.alternativas.length ? c.alternativas : NUEVA.contenido.alternativas } })}>{Object.entries(TIPOS_PREGUNTA).map(([t, n]) => <option key={t} value={t}>{n}</option>)}</Selector>}</Campo>
          <Campo etiqueta="Dificultad" error={error.dificultad}>{(x) => <Selector {...x} value={p.dificultad} onChange={(e) => setP({ ...p, dificultad: Number(e.target.value) })}>{Object.entries(DIFICULTADES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>}</Campo>
        </div>
        <Campo etiqueta="Enunciado" error={de('enunciado')} ayuda="Las fórmulas van entre signos $: por ejemplo $\frac{3}{4}$ o $x^2$.">{(x) => <Textarea {...x} required rows={4} value={c.enunciado} onChange={(e) => poner({ enunciado: e.target.value })} />}</Campo>
        <EditorFigura visual={c.visual} alCambiar={(visual) => poner({ visual })} />
        {['grafico', 'tabla', 'problema'].includes(p.tipo) && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={c.alternativas.length > 0} onChange={(e) => poner({ alternativas: e.target.checked ? NUEVA.contenido.alternativas : [] })} /> Con alternativas (si no, la respuesta es un número)</label>
        )}
        {conAlternativas
          ? (
            <fieldset className="grid gap-2">
              <legend className="mb-1.5 text-sm font-medium">Alternativas: marca la correcta e indica qué error revela cada una de las otras</legend>
              {c.alternativas.map((a, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border p-2">
                  <input type="radio" name="correcta" className="size-4 accent-primary" checked={a.es_correcta} aria-label={`La alternativa ${i + 1} es la correcta`} onChange={() => alternativa(i, { es_correcta: true })} />
                  <Input className="min-w-40 flex-1" aria-label={`Texto de la alternativa ${i + 1}`} value={a.texto} onChange={(e) => alternativa(i, { texto: e.target.value })} />
                  {!a.es_correcta && <Selector className="w-auto max-w-56" aria-label={`Error que revela la alternativa ${i + 1}`} value={a.tipo_error || 'no_identificado'} onChange={(e) => alternativa(i, { tipo_error: e.target.value })}>{Object.entries(ERRORES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</Selector>}
                  <Button type="button" size="icon" variant="ghost" aria-label={`Quitar la alternativa ${i + 1}`} disabled={c.alternativas.length <= 2 || a.es_correcta} onClick={() => poner({ alternativas: c.alternativas.filter((_, j) => j !== i) })}><Trash2 /></Button>
                  {a.visual && <Visual datos={a.visual} className="w-full" />}
                </div>
              ))}
              {de('alternativas') && <p role="alert" className="text-sm text-destructive">{de('alternativas')}</p>}
              <Button type="button" size="sm" variant="outline" className="justify-self-start" disabled={c.alternativas.length >= 6} onClick={() => poner({ alternativas: [...c.alternativas, ALTERNATIVA] })}><Plus /> Agregar alternativa</Button>
            </fieldset>
          )
          : (
            <div className="grid gap-4 sm:grid-cols-3">
              <Campo etiqueta="Respuesta" error={de('respuesta')} ayuda="12, 3.5 o 7/2">{(x) => <Input {...x} required value={c.respuesta} onChange={(e) => poner({ respuesta: e.target.value })} />}</Campo>
              <Campo etiqueta="Unidad (opcional)" error={de('unidad')}>{(x) => <Input {...x} maxLength={20} value={c.unidad} onChange={(e) => poner({ unidad: e.target.value })} />}</Campo>
              <Campo etiqueta="Margen aceptado" error={de('tolerancia')} ayuda="0 exige el valor exacto">{(x) => <Input {...x} type="number" min={0} step="any" value={c.tolerancia} onChange={(e) => poner({ tolerancia: e.target.value })} />}</Campo>
            </div>
          )}
        <Lista etiqueta="Procedimiento paso a paso" boton="Agregar paso" minimo={1} valores={c.procedimiento} alCambiar={(procedimiento) => poner({ procedimiento })} error={de('procedimiento')} />
        <Campo etiqueta="Explicación: por qué funciona" error={de('explicacion')}>{(x) => <Textarea {...x} required rows={3} value={c.explicacion} onChange={(e) => poner({ explicacion: e.target.value })} />}</Campo>
        <Lista etiqueta="Pistas, de la más general a la más concreta" boton="Agregar pista" valores={c.pistas} alCambiar={(pistas) => poner({ pistas })} error={de('pistas')} />
        {id && <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={p.activa} onChange={(e) => setP({ ...p, activa: e.target.checked })} /> Activa: puede usarse en prácticas y evaluaciones nuevas</label>}
        {guardar.error && Object.keys(error).length > 0 && <p role="alert" className="rounded-lg bg-peligro-suave p-3 text-sm text-destructive">{guardar.error.message}</p>}
        <div className="flex gap-2"><Button type="submit" disabled={guardar.isPending}>{guardar.isPending ? <Girando /> : <Save />} {id ? 'Guardar versión nueva' : 'Crear pregunta'}</Button><Button type="button" variant="outline" onClick={alCancelar}>Cancelar</Button></div>
      </Panel>
      <Panel titulo="Así la verá el estudiante" className="xl:sticky xl:top-20">
        <div className="grid gap-4">
          {c.enunciado ? <Texto className="text-lg">{c.enunciado}</Texto> : <p className="text-muted-foreground">Escribe el enunciado.</p>}
          {c.visual && <Visual datos={c.visual} />}
          {conAlternativas && <ul className="grid gap-2">{c.alternativas.map((a, i) => <li key={i} className="flex gap-2 rounded-lg border p-2.5"><span className="font-heading font-medium">{'ABCDEF'[i]}</span><Texto linea>{a.texto}</Texto></li>)}</ul>}
        </div>
      </Panel>
    </form>
  )
}

function Vista({ p }: { p: Pregunta }) {
  const navegar = useNavigate()
  const [editar, setEditar] = useState(false)
  const [observar, setObservar] = useState(false)
  const versiones = useDatos<Contenido[]>(`/preguntas/${p.id}/versiones`)
  const aprobar = useAccion(() => api.post(`/preguntas/${p.id}/revisar`, { estado: 'aprobado', nota: '' }), { exito: 'Pregunta aprobada', refresca: ['/preguntas', '/evaluaciones'] })
  const copiar = () => navegar('/preguntas/nueva', { state: { ...p, banco: p.banco === 'evaluacion' ? p.banco : 'practica', activa: true } })
  if (editar) return <><Encabezado titulo="Editar pregunta">Los intentos ya respondidos conservan la versión con la que se rindieron.</Encabezado><Formulario inicial={p} id={p.id} alCancelar={() => setEditar(false)} /></>
  return (
    <>
      <Encabezado
        titulo={`Pregunta ${p.id}`}
        acciones={(
          <>
            <Button variant="outline" onClick={copiar}><Copy /> Crear mi versión</Button>
            {p.propia && <Button variant="outline" onClick={() => setEditar(true)}>Editar</Button>}
            <Button variant="outline" onClick={() => setObservar(true)}><MessageSquareWarning /> Observar</Button>
            {p.estado_revision !== 'aprobado' && <Button disabled={aprobar.isPending} onClick={() => aprobar.mutate()}><CheckCheck /> Aprobar</Button>}
          </>
        )}
      >
        <p className="flex flex-wrap items-center gap-2"><CodigoDesempeno codigo={p.desempeno} />{BANCOS[p.banco]} · {TIPOS_PREGUNTA[p.tipo]} · {DIFICULTADES[p.dificultad]} · {ORIGENES[p.origen]}<Revision estado={p.estado_revision} />{!p.activa && <Etiqueta>Inactiva</Etiqueta>}</p>
        {p.revisado_por_nombre && <p className="mt-1 text-sm">Revisada por {p.revisado_por_nombre} el {fecha(p.fecha_revision, 'hora')}{p.nota_revision && `: ${p.nota_revision}`}</p>}
      </Encabezado>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel><div className="grid gap-5"><Texto className="text-lg">{p.contenido.enunciado}</Texto>{p.contenido.visual && <Visual datos={p.contenido.visual} />}<PreguntaResuelta c={p.contenido} /></div></Panel>
        <Panel titulo="Versiones">
          <Datos consulta={versiones} filas={1}>{(filas) => <ol className="grid gap-3 text-sm">{filas.map((v) => <li key={v.id}><details><summary className="cursor-pointer rounded outline-none focus-visible:ring-3 focus-visible:ring-ring/50">Versión {v.numero} · {fecha(v.creada, 'hora')}{v.autor && ` · ${v.autor}`}</summary><Texto className="mt-2 rounded-lg bg-muted p-3">{v.enunciado}</Texto></details></li>)}</ol>}</Datos>
        </Panel>
      </div>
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
      <Button asChild variant="link" className="mb-2 px-0"><Link to="/preguntas"><ArrowLeft /> Banco de preguntas</Link></Button>
      {nueva
        ? <><Encabezado titulo="Crear pregunta" /><Formulario inicial={(state as Borrador | null) ?? NUEVA} alCancelar={() => navegar('/preguntas')} /></>
        : <Datos consulta={consulta}>{(p) => <Vista key={p.contenido.id} p={p} />}</Datos>}
    </>
  )
}
