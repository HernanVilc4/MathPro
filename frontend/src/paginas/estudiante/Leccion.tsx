import { ArrowRight, Check, ChevronRight, ExternalLink, FileText, Shuffle } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Texto } from '@/comun/Texto'
import { Tutor } from '@/comun/Tutor'
import { Barra, Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Simular } from '@/laboratorio/MarcoSimulador'
import { api } from '@/lib/api'
import { cliente, refrescar, useAccion, useDatos } from '@/lib/datos'
import type { DatosVisual, Desempeno } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { EmpezarPractica } from './acciones'

interface Recurso { id: number; tipo: string; titulo: string; descripcion: string; fuente: string; url: string }
interface Ejemplo { enunciado: string; pasos: string[]; respuesta: string }
interface DatosLeccion {
  id: number
  titulo: string
  es_alternativa: boolean
  desempeno: Desempeno
  unidad: string
  objetivo: string
  previos: string[]
  explicacion: string
  cotidianos: string
  visuales: { titulo: string; texto: string; visual: DatosVisual }[]
  ejemplos: Ejemplo[]
  simulador: string
  resumen: string
  repaso: string
  recursos: Recurso[]
  pasos: string[]
  hechos: string[]
  porcentaje: number
  otra_version: { id: number; titulo: string; es_alternativa: boolean } | null
  validada: boolean
}

const TITULOS: Record<string, string> = {
  teoria: 'La idea', cotidianos: 'En la vida diaria', visuales: 'Míralo', actividad: 'Laboratorio', ejemplos: 'Ejemplos resueltos',
  guiada: 'Práctica guiada', independiente: 'Práctica independiente', corta: 'Evaluación corta', resumen: 'Resumen',
}
const PRACTICAS: Record<string, string> = {
  guiada: 'Ejercicios básicos con todas las pistas a la vista.',
  independiente: 'Resuelve por tu cuenta. Puedes pedir pistas cuando las necesites.',
  corta: 'Comprueba lo aprendido, sin pistas. No afecta tus exámenes.',
}

/** Solo reproduce los dominios que el sistema conoce; cualquier otro enlace se abre en una pestaña nueva. */
function incrustar(url: string) {
  const u = new URL(url)
  const sitio = u.hostname.replace(/^(www|m)\./, '')
  const id = sitio === 'youtu.be' ? u.pathname.slice(1) : sitio === 'youtube.com' ? (u.searchParams.get('v') ?? /^\/(?:embed|shorts)\/([\w-]+)/.exec(u.pathname)?.[1]) : null
  if (id && /^[\w-]{6,20}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`
  const vimeo = sitio === 'vimeo.com' && /^\/(\d+)/.exec(u.pathname)?.[1]
  return vimeo ? `https://player.vimeo.com/video/${vimeo}` : null
}

function Material({ r }: { r: Recurso }) {
  const marco = r.tipo === 'video_enlace' ? incrustar(r.url) : null
  return (
    <figure className="grid gap-2 rounded-lg border p-3">
      {marco && <iframe src={marco} title={r.titulo} className="aspect-video w-full rounded-md" allow="fullscreen; picture-in-picture" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />}
      {r.tipo === 'video_archivo' && <video controls preload="metadata" className="aspect-video w-full rounded-md bg-black" src={`/api/recursos/${r.id}/archivo`} />}
      <figcaption>
        <p className="font-medium">{r.titulo}</p>
        {r.descripcion && <p className="text-sm text-muted-foreground">{r.descripcion}</p>}
        {r.fuente && <p className="text-xs text-muted-foreground">Fuente: {r.fuente}</p>}
        {r.tipo === 'documento' && <Button asChild variant="outline" size="sm" className="mt-2"><a href={`/api/recursos/${r.id}/archivo`} target="_blank" rel="noreferrer"><FileText /> Abrir PDF</a></Button>}
        {r.url && !marco && <Button asChild variant="outline" size="sm" className="mt-2"><a href={r.url} target="_blank" rel="noreferrer noopener"><ExternalLink /> Abrir enlace</a></Button>}
      </figcaption>
    </figure>
  )
}

function EjemploResuelto({ ejemplo, numero }: { ejemplo: Ejemplo; numero: number }) {
  const [vistos, setVistos] = useState(0)
  const total = ejemplo.pasos.length
  return (
    <article className="grid gap-4 rounded-lg border p-4">
      <h3 className="text-sm font-medium text-muted-foreground">Ejemplo {numero}</h3>
      <Texto className="font-medium">{ejemplo.enunciado}</Texto>
      <ol className="grid gap-3" aria-live="polite">
        {ejemplo.pasos.slice(0, vistos).map((p, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent font-heading text-xs font-medium text-accent-foreground">{i + 1}</span>
            <Texto className="min-w-0 flex-1">{p}</Texto>
          </li>
        ))}
        {vistos > total && <li className="rounded-lg bg-exito-suave px-4 py-3 text-exito"><Texto>{`**Respuesta:** ${ejemplo.respuesta}`}</Texto></li>}
      </ol>
      {vistos <= total && (
        <Button variant="outline" size="sm" className="justify-self-start" onClick={() => setVistos(vistos + 1)}>
          {vistos === 0 ? 'Ver el primer paso' : vistos < total ? 'Siguiente paso' : 'Ver la respuesta'} <ChevronRight />
        </Button>
      )}
    </article>
  )
}

function Contenido({ l, paso }: { l: DatosLeccion; paso: string }): ReactNode {
  switch (paso) {
    case 'teoria':
      return (
        <div className="grid gap-5">
          <div className="grid gap-4 rounded-lg bg-secondary p-4 text-secondary-foreground sm:grid-cols-2">
            <div><p className="text-sm font-medium">Qué vas a lograr</p><Texto className="mt-1 text-sm">{l.objetivo}</Texto></div>
            <div><p className="text-sm font-medium">Qué necesitas recordar</p><ul className="mt-1 list-disc pl-4 text-sm">{l.previos.map((p) => <li key={p}><Texto linea>{p}</Texto></li>)}</ul></div>
          </div>
          <Texto className="max-w-prose text-[1.05rem]">{l.explicacion}</Texto>
          {l.recursos.length > 0 && <div className="grid gap-3"><h3 className="font-medium">Materiales de tu docente</h3><div className="grid gap-3 md:grid-cols-2">{l.recursos.map((r) => <Material key={r.id} r={r} />)}</div></div>}
        </div>
      )
    case 'cotidianos': return <Texto className="max-w-prose text-[1.05rem]">{l.cotidianos}</Texto>
    case 'visuales':
      return (
        <div className="grid gap-6 md:grid-cols-2">
          {l.visuales.map((v) => (
            <article key={v.titulo} className="grid content-start gap-3 rounded-lg border p-4">
              <h3 className="font-medium"><Texto linea>{v.titulo}</Texto></h3>
              <Visual datos={v.visual} titulo={v.visual.alt ? undefined : v.titulo} />
              <Texto className="text-sm text-muted-foreground">{v.texto}</Texto>
            </article>
          ))}
        </div>
      )
    case 'actividad': return <Simular id={l.simulador} />
    case 'ejemplos': return <div className="grid gap-4">{l.ejemplos.map((e, i) => <EjemploResuelto key={i} ejemplo={e} numero={i + 1} />)}</div>
    case 'resumen':
      return (
        <div className="grid gap-5">
          <Texto className="max-w-prose text-[1.05rem]">{l.resumen}</Texto>
          {l.repaso && <div className="rounded-lg bg-aviso-suave p-4"><p className="text-sm font-medium text-aviso">Para no olvidarlo</p><Texto className="mt-1 text-sm">{l.repaso}</Texto></div>}
        </div>
      )
    default:
      return (
        <div className="grid justify-items-start gap-4">
          <p className="text-muted-foreground">{PRACTICAS[paso]}</p>
          <EmpezarPractica size="lg" cuerpo={{ desempeno: l.desempeno.codigo, tipo: paso }}>{l.hechos.includes(paso) ? 'Practicar otra vez' : 'Empezar'} <ArrowRight /></EmpezarPractica>
        </div>
      )
  }
}

const LECTURA = ['teoria', 'cotidianos', 'visuales', 'ejemplos', 'resumen']

function Vista({ l }: { l: DatosLeccion }) {
  const [paso, setPaso] = useState(() => l.pasos.find((p) => !l.hechos.includes(p)) ?? l.pasos[0])
  const lista = useRef<HTMLOListElement>(null)
  const indice = l.pasos.indexOf(paso)
  useEffect(() => { lista.current?.children[indice].scrollIntoView({ block: 'nearest', inline: 'center' }) }, [indice])
  const siguiente = l.pasos[indice + 1]
  const ir = (p: string) => { setPaso(p); document.getElementById('contenido')?.scrollIntoView() }
  const marcar = useAccion(() => api.post<{ hechos: string[]; porcentaje: number }>(`/mi/lecciones/${l.id}/paso`, { paso }), {
    alTerminar: (r) => {
      cliente.setQueryData<DatosLeccion>([`/mi/lecciones/${l.id}`], (d) => d && { ...d, ...r })
      void refrescar('/mi/inicio', '/mi/lecciones?', '/mi/ruta', '/mi/progreso')
      if (r.porcentaje === 100) void refrescar('/mi/lecciones')
      if (siguiente) ir(siguiente)
    },
  })
  return (
    <>
      <Encabezado titulo={l.titulo} acciones={<Tutor desempeno={l.desempeno} />}>
        <p className="flex flex-wrap items-center gap-2"><CodigoDesempeno codigo={l.desempeno.codigo} />{l.desempeno.descripcion}</p>
        {!l.validada && <p className="mt-2 text-sm">Contenido inicial, pendiente de revisión docente.</p>}
      </Encabezado>
      <div className="grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Partes de la lección" className="grid gap-3 lg:sticky lg:top-20">
          <div className="flex items-center gap-3 text-sm"><Barra valor={l.porcentaje} etiqueta="Avance de la lección" className="flex-1" /><span className="tabular-nums">{l.porcentaje} %</span></div>
          <ol ref={lista} className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:px-0">
            {l.pasos.map((p, i) => (
              <li key={p} className="shrink-0">
                <button
                  type="button" onClick={() => ir(p)} aria-current={p === paso ? 'step' : undefined}
                  className={cn('flex min-h-10 w-full items-center gap-2.5 rounded-lg border bg-card px-3 py-1.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:border-transparent lg:bg-transparent', p === paso ? 'border-primary bg-accent font-medium text-accent-foreground lg:bg-accent' : 'hover:bg-muted')}
                >
                  <span className={cn('grid size-5 shrink-0 place-items-center rounded-full border text-[0.7rem]', l.hechos.includes(p) && 'border-transparent bg-exito text-card')}>{l.hechos.includes(p) ? <Check className="size-3.5" aria-label="Hecho" /> : i + 1}</span>
                  {TITULOS[p]}
                </button>
              </li>
            ))}
          </ol>
          {l.otra_version && (
            <Link to={`/lecciones/${l.otra_version.id}`} className="flex items-start gap-2 rounded-lg border border-dashed p-3 text-sm hover:bg-muted">
              <Shuffle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>{l.es_alternativa ? 'Volver a la lección principal' : '¿No quedó claro? Mira otra forma de explicarlo'}</span>
            </Link>
          )}
        </nav>
        <Panel titulo={TITULOS[paso]} className="sm:p-7">
          <Contenido key={paso} l={l} paso={paso} />
          <div className="mt-8 flex flex-wrap gap-3 border-t pt-5">
            {LECTURA.includes(paso) && !l.hechos.includes(paso)
              ? <Button disabled={marcar.isPending} onClick={() => marcar.mutate()}><Check /> Entendido{siguiente && ', continuar'}</Button>
              : siguiente && <Button variant={l.hechos.includes(paso) ? 'default' : 'outline'} onClick={() => ir(siguiente)}>Siguiente: {TITULOS[siguiente]} <ArrowRight /></Button>}
            {!siguiente && l.hechos.includes(paso) && <Button asChild variant="outline"><Link to="/ruta">Volver a mi ruta</Link></Button>}
          </div>
        </Panel>
      </div>
    </>
  )
}

export default function Leccion() {
  const { id } = useParams()
  const consulta = useDatos<DatosLeccion>(`/mi/lecciones/${id}`)
  return <Datos consulta={consulta}>{(l) => <Vista key={l.id} l={l} />}</Datos>
}
