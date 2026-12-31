import { ArrowLeft, ArrowRight, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Editor } from '@/comun/Editor'
import { Encabezado, Panel, Volver } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS, CodigoDesempeno } from '@/comun/competencias'
import { Girando } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import { DIFICULTADES, plural } from '@/lib/formato'
import { cn } from '@/lib/utils'
import { CONDICIONES } from './Evaluaciones'
import { Enunciado, type PreguntaInstrumento } from './Instrumento'
import { Revision, useDesempenos, useSecciones } from './comunes'

const PASOS = ['Elige los temas', 'Revisa las preguntas', 'Programa']
const MINUTOS_PREGUNTA = 3

/** Crea un examen en tres pasos. MathPro propone las preguntas y el docente decide; elegirlas una por una sigue en `/evaluaciones/nueva`. */
export default function CrearEvaluacion() {
  const navegar = useNavigate()
  const temas = useDesempenos()
  const secciones = useSecciones()
  const [paso, setPaso] = useState(0)
  const [codigos, setCodigos] = useState<string[]>([])
  const [cantidad, setCantidad] = useState(10)
  const [dificultad, setDificultad] = useState(0)
  const [preguntas, setPreguntas] = useState<PreguntaInstrumento[]>([])
  const [programar, setProgramar] = useState(false)
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }) }, [paso])

  const proponer = useAccion((d: { desempenos: string[]; cantidad: number; cambia?: number }) => api.post<PreguntaInstrumento[]>('/evaluaciones/proponer', {
    desempenos: d.desempenos, cantidad: d.cantidad, dificultad: dificultad || null, excluir: d.cantidad > 1 ? [] : preguntas.map((p) => p.pregunta),
  }), {
    alTerminar: (nuevas, d) => {
      if (d.cantidad > 1) {
        if (nuevas.length) { setPreguntas(nuevas); setPaso(1) }
        if (nuevas.length && nuevas.length < d.cantidad) toast.info(`Solo hay ${plural(nuevas.length, 'pregunta')} con esos temas y esa dificultad.`)
      }
      else if (d.cambia) setPreguntas((l) => l.map((p) => (p.pregunta === d.cambia ? nuevas[0] ?? p : p)))
      else setPreguntas((l) => [...l, ...nuevas])
      if (!nuevas.length) toast.info(d.cantidad > 1 ? 'No hay preguntas de esa dificultad en estos temas. Prueba con «Variada».' : 'No quedan más preguntas distintas de este tema con esa dificultad.')
    },
  })
  const marcar = (cs: string[], si: boolean) => setCodigos((l) => (si ? [...new Set([...l, ...cs])] : l.filter((c) => !cs.includes(c))))
  const elegidos = temas.filter((t) => codigos.includes(t.codigo))
  const nombre = elegidos.length > 2 ? `${elegidos[0]?.nombre_corto} y ${elegidos.length - 1} temas más` : elegidos.map((t) => t.nombre_corto).join(', ')

  return (
    <>
      <Volver a="/evaluaciones">Evaluaciones</Volver>
      <Encabezado titulo="Crear evaluación" acciones={paso === 0 && <Button asChild variant="outline"><Link to="/evaluaciones/nueva">Elegir las preguntas a mano</Link></Button>}>
        En tres pasos. MathPro propone las preguntas y tú decides cuáles van.
      </Encabezado>
      <ol aria-label="Pasos" className="mb-5 grid grid-cols-3 gap-2">
        {PASOS.map((p, i) => {
          const actual = i === (programar ? 2 : paso)
          return <li key={p} aria-current={actual ? 'step' : undefined} className={cn('border-t-4 pt-2 leading-5', actual ? 'border-maiz font-bold' : i < paso ? 'border-foreground' : 'text-muted-foreground')}>{i + 1}. {p}</li>
        })}
      </ol>

      {paso === 0 && (
        <Panel>
          <form onSubmit={(e) => { e.preventDefault(); proponer.mutate({ desempenos: codigos, cantidad }) }} className="grid gap-6">
            <fieldset className="min-w-0">
              <legend className="mb-3 text-xl font-extrabold">¿Qué temas entran?</legend>
              <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
                {CODIGOS.map((c) => {
                  const suyos = temas.filter((t) => t.competencia === c)
                  const n = suyos.filter((t) => codigos.includes(t.codigo)).length
                  return (
                    <div key={c} role="group" aria-label={COMPETENCIAS[c].nombre}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 border-b-2 font-bold" style={{ borderColor: COMPETENCIAS[c].color }}>
                        <Checkbox checked={n === 0 ? false : n === suyos.length || 'indeterminate'} onCheckedChange={(v) => marcar(suyos.map((t) => t.codigo), v === true)} />{COMPETENCIAS[c].nombre}, todos
                      </label>
                      {suyos.map((t) => <label key={t.codigo} className="flex min-h-11 cursor-pointer items-center gap-3 pl-4 leading-5"><Checkbox checked={codigos.includes(t.codigo)} onCheckedChange={(v) => marcar([t.codigo], v === true)} /><CodigoDesempeno codigo={t.codigo} />{t.nombre_corto}</label>)}
                    </div>
                  )
                })}
              </div>
            </fieldset>
            <div className="flex flex-wrap gap-x-10 gap-y-5">
              <Opciones etiqueta="Cantidad de preguntas" valor={cantidad} alCambiar={setCantidad} opciones={[5, 10, 15, 20].map((n) => ({ valor: n, texto: n }))} />
              <Opciones etiqueta="Dificultad" valor={dificultad} alCambiar={setDificultad} opciones={[{ valor: 0, texto: 'Variada' }, ...[1, 2, 3].map((n) => ({ valor: n, texto: DIFICULTADES[n] }))]} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <p role="status">{codigos.length ? `${plural(codigos.length, 'tema elegido', 'temas elegidos')}${codigos.length > cantidad ? `: con ${cantidad} preguntas, algunos quedarán fuera` : ''}` : 'Elige al menos un tema.'}</p>
              {preguntas.length > 0 && <Button variant="outline" size="lg" className="sm:ml-auto" onClick={() => setPaso(1)}>Seguir con las que ya tenía</Button>}
              <Button type="submit" size="lg" disabled={!codigos.length || proponer.isPending}>{preguntas.length ? 'Proponer otras' : 'Proponer preguntas'} {proponer.isPending ? <Girando /> : <ArrowRight />}</Button>
            </div>
          </form>
        </Panel>
      )}

      {paso === 1 && (
        <Panel>
          <h2 ref={titulo} tabIndex={-1} className="text-xl font-extrabold outline-none">{plural(preguntas.length, 'pregunta')}</h2>
          <p className="mt-1 mb-4 text-muted-foreground">Léelas con su solución. Si una no te sirve, cámbiala por otra del mismo tema.</p>
          <ol>
            {preguntas.map((p, i) => (
              <li key={p.pregunta} className="border-t-[1.5px] py-5">
                <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.95rem]">
                  <strong className="min-w-7 font-heading text-lg [font-stretch:125%]">{i + 1}</strong><CodigoDesempeno codigo={p.desempeno} />{p.tipo_texto}<Revision estado={p.estado_revision} />
                  <span className="flex gap-2 sm:ml-auto">
                    <Button variant="outline" className="px-3.5" aria-label={`Cambiar la pregunta ${i + 1}`} disabled={proponer.isPending} onClick={() => proponer.mutate({ desempenos: [p.desempeno], cantidad: 1, cambia: p.pregunta })}><RefreshCw /> Cambiar</Button>
                    <Button variant="outline" className="px-3.5" aria-label={`Quitar la pregunta ${i + 1}`} onClick={() => setPreguntas(preguntas.filter((x) => x !== p))}><Trash2 /> Quitar</Button>
                  </span>
                </div>
                <Enunciado p={p} />
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3 border-t-[1.5px] pt-4">
            <Button variant="outline" onClick={() => setPaso(0)}><ArrowLeft /> Volver a los temas</Button>
            <Button variant="outline" disabled={proponer.isPending} onClick={() => proponer.mutate({ desempenos: [codigos[preguntas.length % codigos.length]], cantidad: 1 })}><Plus /> Agregar otra</Button>
            <Button className="sm:ml-auto" disabled={!preguntas.length} onClick={() => setProgramar(true)}>Ponerle nombre y programar <ArrowRight /></Button>
          </div>
        </Panel>
      )}

      {programar && (
        <Editor
          titulo="Nombre y programación" descripcion={`${plural(preguntas.length, 'pregunta')}. Si todavía no sabes para cuándo es, deja la sección vacía y prográmala después.`}
          ruta="/evaluaciones" refresca={['/evaluaciones', '/aplicaciones']} exito="Evaluación creada" boton="Crear evaluación" alCerrar={() => setProgramar(false)} alGuardar={() => navegar('/evaluaciones')}
          fijo={{ tipo: 'docente', preguntas: preguntas.map((p) => p.pregunta) }}
          inicial={{ titulo: `Evaluación: ${nombre}`.slice(0, 140), seccion: secciones.length === 1 ? secciones[0].id : '', duracion_min: Math.max(15, preguntas.length * MINUTOS_PREGUNTA), intentos_maximos: 1, orden_aleatorio: true, habilitada: true }}
          campos={[
            { clave: 'titulo', etiqueta: 'Título' },
            { clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', opcional: true, opciones: secciones.map((s) => ({ valor: s.id, texto: s.texto })) },
            ...CONDICIONES.map((c) => ({ ...c, si: (v: Record<string, unknown>) => Boolean(v.seccion) })),
            { clave: 'instrucciones', etiqueta: 'Instrucciones', tipo: 'area', opcional: true },
          ]}
        />
      )}
    </>
  )
}
