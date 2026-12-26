import { ArrowRight, Check, ExternalLink, FileText, Shuffle } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Texto } from '@/comun/Texto'
import { Tutor } from '@/comun/Tutor'
import { Barra, BOTON_PORTADA, Volver } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Explicacion } from '@/explicaciones/Explicacion'
import { escenasDe } from '@/explicaciones'
import type { Escena } from '@/explicaciones/tipos'
import { Simular } from '@/laboratorio/MarcoSimulador'
import { api } from '@/lib/api'
import { PRACTICAS, porc } from '@/lib/formato'
import { cliente, refrescar, useAccion, useDatos } from '@/lib/datos'
import type { DatosVisual, Desempeno } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { EmpezarPractica } from './acciones'
import type { Lugar } from './datos'

interface Recurso { id: number; tipo: string; titulo: string; descripcion: string; fuente: string; url: string }
interface Ejemplo { enunciado: string; visual: DatosVisual | null; pasos: string[]; respuesta: string }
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
  minutos: number
  lugar: Lugar | null
  otra_version: { id: number; titulo: string; es_alternativa: boolean } | null
  validada: boolean
}

const TITULOS: Record<string, string> = {
  teoria: 'La idea', cotidianos: 'En la vida diaria', visuales: 'Míralo', actividad: 'Laboratorio', ejemplos: 'Ejemplos resueltos',
  guiada: 'Práctica guiada', independiente: 'Práctica independiente', corta: 'Evaluación corta', resumen: 'Resumen',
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

/** Lo que toca ahora: en el celular va de borde a borde; en pantallas anchas ocupa su columna. */
const FRANJA = 'bg-portada py-6 text-portada-texto max-lg:sangre lg:p-8'
const LECTURA_AMPLIA = 'max-w-prose text-[1.05rem] leading-[1.6] lg:text-lg lg:leading-[1.6]'
const SUBTITULO = 'text-xl leading-7 font-extrabold tracking-tight'

function Material({ r }: { r: Recurso }) {
  const marco = r.tipo === 'video_enlace' ? incrustar(r.url) : null
  return (
    <figure className="grid gap-2 border-t pt-4">
      {marco && <iframe src={marco} title={r.titulo} className="aspect-video w-full" allow="fullscreen; picture-in-picture" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />}
      {r.tipo === 'video_archivo' && <video controls preload="metadata" className="aspect-video w-full bg-black" src={`/api/recursos/${r.id}/archivo`} />}
      <figcaption>
        <p className="font-bold">{r.titulo}</p>
        {r.descripcion && <p className="text-sm text-muted-foreground">{r.descripcion}</p>}
        {r.fuente && <p className="text-xs text-muted-foreground">Fuente: {r.fuente}</p>}
        {r.tipo === 'documento' && <Button asChild variant="outline" size="sm" className="mt-2"><a href={`/api/recursos/${r.id}/archivo`} target="_blank" rel="noreferrer"><FileText /> Abrir PDF</a></Button>}
        {r.url && !marco && <Button asChild variant="outline" size="sm" className="mt-2"><a href={r.url} target="_blank" rel="noreferrer noopener"><ExternalLink /> Abrir enlace</a></Button>}
      </figcaption>
    </figure>
  )
}

/** «**Título.** explicación»: el título va en su propia línea. Un paso sin título se muestra tal cual. */
function PasoExplicado({ children }: { children: string }) {
  const [, titulo, resto] = /^\*\*([^*]+?)\.?\*\*\s+(.+)$/.exec(children) ?? []
  if (!titulo) return <Texto className="min-w-0 flex-1">{children}</Texto>
  return (
    <div className="min-w-0 flex-1">
      <p className="text-[1.05rem] font-bold lg:text-lg"><Texto linea>{titulo}</Texto></p>
      <Texto className="mt-0.5 max-w-prose lg:text-[1.05rem]">{resto}</Texto>
    </div>
  )
}

function EjemploResuelto({ ejemplo, numero }: { ejemplo: Ejemplo; numero: number }) {
  const [vistos, setVistos] = useState(0)
  const total = ejemplo.pasos.length
  return (
    <article className="grid gap-4 border-t-3 border-foreground py-5">
      <h3 className="font-bold text-muted-foreground [font-stretch:100%]">Ejemplo {numero}</h3>
      <Texto className="text-[1.05rem] font-semibold lg:text-lg">{ejemplo.enunciado}</Texto>
      {ejemplo.visual && <Visual datos={ejemplo.visual} className="bg-card p-4" />}
      <ol className="grid gap-5 empty:hidden" aria-live="polite">
        {ejemplo.pasos.slice(0, vistos).map((p, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center border-2 border-foreground text-sm font-extrabold">{i + 1}</span>
            <PasoExplicado>{p}</PasoExplicado>
          </li>
        ))}
        {vistos > total && <li className="bg-exito-suave px-4 py-3 text-exito"><Texto>{`**Respuesta:** ${ejemplo.respuesta}`}</Texto></li>}
      </ol>
      {vistos <= total && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Button variant="outline" className="text-base max-sm:w-full" onClick={() => setVistos(vistos + 1)}>
            {vistos === 0 ? 'Ver el primer paso' : vistos < total ? `Siguiente paso (${vistos + 1} de ${total})` : 'Ver la respuesta'}
          </Button>
          {vistos < total && <Button variant="link" className="px-0 text-base" onClick={() => setVistos(total + 1)}>Ver todos los pasos</Button>}
        </div>
      )}
    </article>
  )
}

/** Primero se entiende moviendo; el texto completo queda a un toque para quien quiera leerlo o repasarlo. */
function Teoria({ l, titulo, alTerminar }: { l: DatosLeccion; titulo: ReactNode; alTerminar: () => void }) {
  const [escenas, setEscenas] = useState<Escena[] | null>()
  const { codigo } = l.desempeno
  useEffect(() => {
    let vigente = true
    escenasDe(codigo, l.es_alternativa).catch(() => null).then((e) => { if (vigente) setEscenas(e) })
    return () => { vigente = false }
  }, [codigo, l.es_alternativa])
  const escrita = (
    <div className="grid gap-6">
      <div className={FRANJA}>
        <p className="text-[0.95rem] font-bold">Qué vas a lograr</p>
        <Texto className="mt-1 text-lg leading-snug lg:text-xl">{l.objetivo}</Texto>
      </div>
      {l.previos.length > 0 && (
        <div className="bg-muted px-4 py-3.5">
          <p className="font-bold">Qué necesitas recordar</p>
          <ul className="mt-1 list-disc pl-5">{l.previos.map((p) => <li key={p}><Texto linea>{p}</Texto></li>)}</ul>
        </div>
      )}
      <Texto className={LECTURA_AMPLIA}>{l.explicacion}</Texto>
    </div>
  )
  return (
    <div className="grid min-w-0 gap-6">
      {titulo}
      {escenas === undefined && <p className="py-16 text-center text-muted-foreground" role="status">Preparando la explicación…</p>}
      {escenas && <Explicacion codigo={codigo} escenas={escenas} alTerminar={alTerminar} />}
      {escenas === null ? escrita : <details className="border-t-3 border-foreground pt-1"><summary className="min-h-11 cursor-pointer py-2.5 text-lg font-bold">Leer la explicación escrita</summary><div className="pt-3">{escrita}</div></details>}
      {l.recursos.length > 0 && <div className="grid gap-3"><h3 className={SUBTITULO}>Materiales de tu docente</h3>{l.recursos.map((r) => <Material key={r.id} r={r} />)}</div>}
    </div>
  )
}

function Contenido({ l, paso, alTerminar }: { l: DatosLeccion; paso: string; alTerminar: () => void }): ReactNode {
  const titulo = <h2 className="text-2xl leading-8 font-extrabold tracking-tight">{TITULOS[paso]}</h2>
  switch (paso) {
    case 'teoria': return <Teoria l={l} titulo={titulo} alTerminar={alTerminar} />
    case 'cotidianos': return <div className="grid gap-4">{titulo}<Texto className={LECTURA_AMPLIA}>{l.cotidianos}</Texto></div>
    case 'visuales':
      return (
        <div className="grid gap-8">
          <h2 className="sr-only">{TITULOS[paso]}</h2>
          {l.visuales.map((v) => (
            <article key={v.titulo}>
              <div className={FRANJA}>
                <h3 className={SUBTITULO}><Texto linea>{v.titulo}</Texto></h3>
                <Visual datos={v.visual} titulo={v.visual.alt ? undefined : v.titulo} className="mt-4 bg-card p-4 text-card-foreground" />
              </div>
              <Texto className={cn(LECTURA_AMPLIA, 'pt-4 lg:px-8')}>{v.texto}</Texto>
            </article>
          ))}
        </div>
      )
    case 'actividad': return <div className="grid gap-4">{titulo}<div className="max-lg:sangre max-lg:px-0"><Simular id={l.simulador} /></div></div>
    case 'ejemplos': return <div className="grid gap-4">{titulo}<div>{l.ejemplos.map((e, i) => <EjemploResuelto key={i} ejemplo={e} numero={i + 1} />)}</div></div>
    case 'resumen':
      return (
        <div className="grid gap-5">
          {titulo}
          <Texto className={LECTURA_AMPLIA}>{l.resumen}</Texto>
          {l.repaso && <div className="bg-muted px-4 py-3.5"><p className="font-bold">Para no olvidarlo</p><Texto className="mt-1">{l.repaso}</Texto></div>}
        </div>
      )
    default:
      return (
        <div className={FRANJA}>
          {titulo}
          <p className="mt-2 mb-5 text-[1.05rem] lg:text-lg">{PRACTICAS[paso]}</p>
          <EmpezarPractica size="lg" className={BOTON_PORTADA} cuerpo={{ desempeno: l.desempeno.codigo, tipo: paso }}>{l.hechos.includes(paso) ? 'Practicar otra vez' : 'Empezar'} <ArrowRight /></EmpezarPractica>
        </div>
      )
  }
}

const LECTURA = ['teoria', 'cotidianos', 'visuales', 'ejemplos', 'resumen']

function Vista({ l }: { l: DatosLeccion }) {
  const [entendida, setEntendida] = useState(false)
  const [paso, setPaso] = useState(() => l.pasos.find((p) => !l.hechos.includes(p)) ?? l.pasos[0])
  const lista = useRef<HTMLOListElement>(null)
  const indice = l.pasos.indexOf(paso)
  useEffect(() => { lista.current?.children[indice].scrollIntoView({ block: 'nearest', inline: 'center' }) }, [indice])
  useEffect(() => { document.title = `${l.titulo} · MathPro` }, [l.titulo])
  const siguiente = l.pasos[indice + 1]
  const ancho = paso === 'actividad' || paso === 'teoria'
  const ir = (p: string) => { setPaso(p); document.getElementById('contenido')?.scrollIntoView() }
  const marcar = useAccion(() => api.post<{ hechos: string[]; porcentaje: number; minutos: number }>(`/mi/lecciones/${l.id}/paso`, { paso }), {
    alTerminar: (r) => {
      cliente.setQueryData<DatosLeccion>([`/mi/lecciones/${l.id}`], (d) => d && { ...d, ...r })
      void refrescar('/mi/inicio', '/mi/lecciones?', '/mi/ruta', '/mi/progreso')
      if (r.porcentaje === 100) void refrescar('/mi/lecciones')
      document.getElementById('contenido')?.focus() // el botón se desactiva al guardar y pierde el foco
      if (siguiente) ir(siguiente)
    },
  })
  return (
    <>
      <Volver a="/lecciones">Mis lecciones</Volver>
      <header className="max-lg:mt-5">
        <p className="flex flex-wrap items-center justify-between gap-x-4 lg:justify-start">
          <span className="flex items-center gap-1.5 font-bold"><CodigoDesempeno codigo={l.desempeno.codigo} className="text-base" /> {l.desempeno.nombre}</span>
          <span>{l.lugar && `Lección ${l.lugar.orden} de ${l.lugar.total}, `}{l.lugar ? 'paso' : 'Paso'} {indice + 1} de {l.pasos.length}</span>
          {l.minutos > 0 && <span className="max-lg:w-full">{l.hechos.length ? 'Te faltan' : 'Te toma'} unos {l.minutos} min</span>}
        </p>
        <h1 className="mt-1.5 text-[1.7rem] leading-[1.15] font-black tracking-[-0.03em] break-words lg:text-4xl">{l.titulo}</h1>
        {!l.validada && <p className="mt-2 text-sm text-muted-foreground">Contenido inicial, pendiente de revisión docente.</p>}
      </header>
      <div className="mt-5 grid items-start gap-x-6 gap-y-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] xl:grid-cols-[13.5rem_minmax(0,1.3fr)_minmax(0,1fr)]">
        <nav aria-label="Partes de la lección" className="grid min-w-0 gap-3 lg:sticky lg:top-6 lg:-ml-3">
          <ol ref={lista} className="flex overflow-x-auto max-lg:sangre lg:grid">
            {l.pasos.map((p, i) => (
              <li key={p} className="shrink-0">
                <button
                  type="button" onClick={() => ir(p)} aria-current={p === paso ? 'step' : undefined}
                  className={cn('flex min-h-11 w-full items-center gap-2.5 px-3 text-left whitespace-nowrap focus-visible:-outline-offset-3 lg:whitespace-normal', p === paso ? 'bg-maiz font-bold text-[#10262b] focus-visible:outline-[#10262b]' : 'hover:bg-muted')}
                >
                  <strong className="grid w-4.5 shrink-0 place-items-center">{l.hechos.includes(p) ? <Check className="size-4.5" strokeWidth={3} aria-label="Hecho" /> : i + 1}</strong>
                  {TITULOS[p]}
                </button>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-3 text-[0.95rem] font-semibold lg:pl-3"><Barra valor={l.porcentaje} etiqueta="Avance de la lección" className="h-3.5 flex-1" /><span className="tabular-nums">{porc(l.porcentaje)}</span></div>
        </nav>
        <section className={cn('min-w-0', ancho && 'xl:col-span-2')}><Contenido key={paso} l={l} paso={paso} alTerminar={() => setEntendida(true)} /></section>
        <div className={cn('grid min-w-0 gap-3 lg:col-start-2', ancho ? 'xl:grid-cols-2' : 'xl:sticky xl:top-6 xl:col-start-3')}>
          {LECTURA.includes(paso) && !l.hechos.includes(paso)
            ? <Button size="lg" variant={paso === 'teoria' && !entendida ? 'outline' : 'default'} className="h-15 justify-between" disabled={marcar.isPending} onClick={() => marcar.mutate()}>Entendido{siguiente && ', continuar'} {siguiente ? <ArrowRight /> : <Check />}</Button>
            : siguiente && <Button size="lg" variant={l.hechos.includes(paso) ? 'default' : 'outline'} className="h-auto min-h-15 justify-between py-2 text-left leading-snug whitespace-normal" onClick={() => ir(siguiente)}>Siguiente: {TITULOS[siguiente]} <ArrowRight /></Button>}
          {!siguiente && l.hechos.includes(paso) && <Button asChild size="lg" className="h-15 justify-between"><Link to="/ruta">Volver a mi ruta <ArrowRight /></Link></Button>}
          <div className="contents *:h-13 *:w-full *:text-[1.05rem]"><Tutor desempeno={l.desempeno} /></div>
          {l.otra_version && (
            <Link to={`/lecciones/${l.otra_version.id}`} className="flex min-h-11 items-center gap-2 underline underline-offset-4 hover:decoration-2">
              <Shuffle className="size-5 shrink-0" aria-hidden />
              <span>{l.es_alternativa ? 'Volver a la lección principal' : '¿No quedó claro? Mira otra forma de explicarlo'}</span>
            </Link>
          )}
        </div>
      </div>
    </>
  )
}

export default function Leccion() {
  const { id } = useParams()
  const consulta = useDatos<DatosLeccion>(`/mi/lecciones/${id}`)
  return <Datos consulta={consulta}>{(l) => <Vista key={l.id} l={l} />}</Datos>
}
