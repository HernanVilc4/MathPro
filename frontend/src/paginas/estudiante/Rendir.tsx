import { Bookmark, ChevronLeft, ChevronRight, CloudOff, CloudUpload, Cloudy, Send, Timer } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Enunciado, Respuesta, respondida, type Valor } from '@/comun/Respuesta'
import { Isotipo } from '@/comun/Logo'
import { TiempoActivo } from '@/comun/tiempo'
import { Barra, Panel, useConfirmar } from '@/comun/bloques'
import { CargaInicial, ErrorCarga, Girando } from '@/comun/estados'
import { ErrorApi, api } from '@/lib/api'
import { cliente, refrescar, useAccion, useDatos } from '@/lib/datos'
import { plural, reloj } from '@/lib/formato'
import type { PreguntaPublica, Resultado } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { VerResultado } from './Resultado'

interface PreguntaExamen extends PreguntaPublica { id: number; orden: number; alternativa: number | null; valor: string; marcada: boolean }
interface EnCurso { en_curso: true; id: number; titulo: string; tipo: string; instrucciones: string; segundos_restantes: number; preguntas: PreguntaExamen[] }
type Estado = EnCurso | ({ en_curso: false } & Resultado)
interface Guardada extends Valor { marcada: boolean }

const clave = (id: number) => `intento-${id}`
const leerPendientes = (id: number): Record<string, Guardada> => {
  try { return JSON.parse(localStorage.getItem(clave(id)) ?? '{}') } catch { return {} }
}

/** Envía cada respuesta al servidor; lo que no llega queda en el equipo y se reintenta, incluso tras cerrar el navegador. */
function useAutoguardado(intento: EnCurso, alCerrarse: () => void) {
  const [estado, setEstado] = useState<'guardado' | 'guardando' | 'sin_conexion'>('guardado')
  const pendientes = useRef(leerPendientes(intento.id))
  const enviando = useRef<Promise<boolean> | null>(null)
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)

  const enviar = useCallback((): Promise<boolean> => {
    if (enviando.current) return enviando.current
    const tarea = async () => {
      for (;;) {
        const [entrada] = Object.entries(pendientes.current)
        if (!entrada) { setEstado('guardado'); return true }
        setEstado('guardando')
        try {
          await api.post(`/mi/intentos/${intento.id}/responder`, { respuesta: Number(entrada[0]), ...entrada[1] })
        } catch (e) {
          if (e instanceof ErrorApi && e.codigo === 'intento_cerrado') { localStorage.removeItem(clave(intento.id)); alCerrarse(); return true }
          if (!(e instanceof ErrorApi) || e.estado === 0 || e.estado >= 500 || e.estado === 403) {
            setEstado('sin_conexion')
            espera.current = setTimeout(() => void enviar(), 4000)
            return false
          }
        }
        // Si cambió mientras se enviaba, queda pendiente la versión nueva.
        if (pendientes.current[entrada[0]] === entrada[1]) delete pendientes.current[entrada[0]]
        localStorage.setItem(clave(intento.id), JSON.stringify(pendientes.current))
      }
    }
    enviando.current = tarea().finally(() => { enviando.current = null })
    return enviando.current
  }, [intento.id, alCerrarse])

  useEffect(() => {
    void enviar()
    const alSalir = (e: BeforeUnloadEvent) => { if (Object.keys(pendientes.current).length) e.preventDefault() }
    const volver = () => void enviar()
    window.addEventListener('beforeunload', alSalir)
    window.addEventListener('online', volver)
    return () => { clearTimeout(espera.current); window.removeEventListener('beforeunload', alSalir); window.removeEventListener('online', volver) }
  }, [enviar])

  const guardar = (id: number, v: Guardada, demora: number) => {
    pendientes.current[id] = v
    localStorage.setItem(clave(intento.id), JSON.stringify(pendientes.current))
    setEstado('guardando')
    clearTimeout(espera.current)
    espera.current = setTimeout(() => void enviar(), demora)
  }
  /** Espera a que todo esté en el servidor antes de entregar. */
  const vaciar = async () => {
    clearTimeout(espera.current)
    await enviando.current
    return enviar()
  }
  return { estado, guardar, vaciar, iniciales: pendientes.current }
}

function Reloj({ limite, alTerminar }: { limite: number; alTerminar: () => void }) {
  const [quedan, setQuedan] = useState(() => (limite - Date.now()) / 1000)
  useEffect(() => {
    const t = setInterval(() => {
      const s = (limite - Date.now()) / 1000
      setQuedan(s)
      if (s <= 0) { clearInterval(t); alTerminar() }
    }, 1000)
    return () => clearInterval(t)
  }, [limite, alTerminar])
  const poco = quedan < 300
  return (
    <span className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 font-heading text-sm font-medium tabular-nums', poco ? 'bg-aviso-suave text-aviso' : 'bg-muted')}>
      <Timer className="size-4" aria-hidden /><span className="sr-only">Tiempo restante:</span>{reloj(quedan)}
      <span className="sr-only" role="status">{poco ? 'Quedan menos de cinco minutos' : ''}</span>
    </span>
  )
}

const GUARDADO = {
  guardado: { icono: Cloudy, texto: 'Guardado' },
  guardando: { icono: CloudUpload, texto: 'Guardando…' },
  sin_conexion: { icono: CloudOff, texto: 'Sin conexión: se guardará al volver' },
}

function Examen({ intento, recargar }: { intento: EnCurso; recargar: () => void }) {
  const { estado, guardar, vaciar, iniciales } = useAutoguardado(intento, recargar)
  const [respuestas, setRespuestas] = useState<Record<number, Guardada>>(() => Object.fromEntries(
    intento.preguntas.map((p) => [p.id, iniciales[p.id] ?? { alternativa: p.alternativa, valor: p.valor, marcada: p.marcada }]),
  ))
  const [limite] = useState(() => Date.now() + intento.segundos_restantes * 1000)
  const [indice, setIndice] = useState(() => Math.max(0, intento.preguntas.findIndex((p) => !respondida(respuestas[p.id]))))
  const { confirmar, dialogo } = useConfirmar()
  const titulo = useRef<HTMLHeadingElement>(null)
  const entrega = useAccion(
    async () => {
      if (!await vaciar()) throw new ErrorApi(0, 'sin_conexion', 'Aún no se guardan todas tus respuestas. Espera a recuperar la conexión y entrega otra vez.')
      return api.post(`/mi/intentos/${intento.id}/entregar`)
    },
    { alTerminar: () => { localStorage.removeItem(clave(intento.id)); void refrescar('/mi/').then(recargar) } },
  )
  const entregar = entrega.mutate
  const vencer = useCallback(() => entregar(), [entregar])

  const p = intento.preguntas[indice]
  const total = intento.preguntas.length
  const hechas = intento.preguntas.filter((x) => respondida(respuestas[x.id])).length
  const marcadas = intento.preguntas.filter((x) => respuestas[x.id].marcada).length
  const actual = respuestas[p.id]
  const poner = (cambio: Partial<Guardada>, demora = 0) => {
    const nueva = { ...actual, ...cambio }
    setRespuestas({ ...respuestas, [p.id]: nueva })
    guardar(p.id, nueva, demora)
  }
  const ir = (i: number) => { setIndice(i); window.scrollTo({ top: 0 }); titulo.current?.focus() }
  const pedirEntrega = () => confirmar({
    titulo: '¿Entregar la evaluación?',
    texto: (
      <div className="grid gap-2">
        <p>Respondiste {hechas} de {total}.{hechas < total && ` Te ${total - hechas === 1 ? 'falta 1 pregunta' : `faltan ${total - hechas} preguntas`}; las que dejes en blanco no suman.`}</p>
        {marcadas > 0 && <p>Tienes {plural(marcadas, 'pregunta marcada', 'preguntas marcadas')} para revisar.</p>}
        <p>Después de entregar no podrás cambiar tus respuestas.</p>
      </div>
    ),
    aceptar: 'Entregar', alAceptar: () => entregar(),
  })
  const { icono: Nube, texto: textoNube } = GUARDADO[estado]
  const noEsNumero = !p.alternativas.length && actual.valor.trim() !== '' && !/\d/.test(actual.valor)

  return (
    <div className="min-h-dvh pb-24">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Isotipo className="size-8" />
          <p className="min-w-0 flex-1 truncate font-heading font-medium">{intento.titulo}</p>
          <span className={cn('flex items-center gap-1.5 text-sm text-muted-foreground', estado === 'sin_conexion' && 'text-aviso')} role="status"><Nube className="size-4" aria-hidden /><span className={cn(estado !== 'sin_conexion' && 'sr-only sm:not-sr-only')}>{textoNube}</span></span>
          <Reloj limite={limite} alTerminar={vencer} />
          <Button onClick={pedirEntrega} disabled={entrega.isPending}>{entrega.isPending ? <Girando /> : <Send />} Entregar</Button>
        </div>
        <Barra valor={(100 * hechas) / total} etiqueta={`Respondiste ${hechas} de ${total}`} className="h-1 rounded-none" />
      </header>
      <main id="contenido" className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <Panel className="p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 ref={titulo} tabIndex={-1} className="text-lg font-medium outline-none">Pregunta {indice + 1} de {total}</h1>
            <Button variant={actual.marcada ? 'secondary' : 'outline'} size="sm" aria-pressed={actual.marcada} onClick={() => poner({ marcada: !actual.marcada })}><Bookmark className={cn(actual.marcada && 'fill-current')} /> {actual.marcada ? 'Marcada para revisar' : 'Marcar para revisar'}</Button>
          </div>
          <div key={p.id} className="grid gap-6">
            <Enunciado pregunta={p} />
            <div>
              <Respuesta pregunta={p} valor={actual} alCambiar={(v) => poner(v, p.alternativas.length ? 0 : 700)} />
              {noEsNumero && <p className="mt-2 text-sm text-aviso">Escribe un número para que tu respuesta pueda calificarse.</p>}
              {respondida(actual) && <Button variant="link" size="sm" className="mt-2 px-0" onClick={() => poner({ alternativa: null, valor: '' })}>Borrar respuesta</Button>}
            </div>
          </div>
          <div className="mt-8 flex justify-between gap-3 border-t pt-5">
            <Button variant="outline" disabled={indice === 0} onClick={() => ir(indice - 1)}><ChevronLeft /> Anterior</Button>
            {indice < total - 1
              ? <Button onClick={() => ir(indice + 1)}>Siguiente <ChevronRight /></Button>
              : <Button onClick={pedirEntrega} disabled={entrega.isPending}><Send /> Entregar</Button>}
          </div>
        </Panel>
        <nav aria-label="Preguntas" className="rounded-xl border bg-card p-4 lg:sticky lg:top-20">
          <p className="mb-3 text-sm text-muted-foreground">{hechas} respondidas · {marcadas} marcadas</p>
          <ol className="grid grid-cols-8 gap-1.5 lg:grid-cols-5">
            {intento.preguntas.map((x, i) => {
              const r = respuestas[x.id]
              return (
                <li key={x.id}>
                  <button
                    type="button" onClick={() => ir(i)} aria-current={i === indice ? 'true' : undefined}
                    aria-label={`Pregunta ${i + 1}, ${respondida(r) ? 'respondida' : 'sin responder'}${r.marcada ? ', marcada' : ''}`}
                    className={cn('relative grid h-9 w-full place-items-center rounded-md border font-heading text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50', respondida(r) && 'border-transparent bg-primary text-primary-foreground', i === indice && 'ring-2 ring-primary ring-offset-2 ring-offset-card')}
                  >
                    {i + 1}{r.marcada && <span className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-card bg-aviso" />}
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="mt-4 hidden lg:block"><TiempoActivo contexto="evaluacion" inicial={cliente.getQueryData<{ minutos_hoy: number }>(['/mi/inicio'])?.minutos_hoy ?? 0} /></div>
        </nav>
      </main>
      {dialogo}
    </div>
  )
}

export default function Rendir() {
  const { id } = useParams()
  const ruta = `/mi/intentos/${id}`
  const { data, error, refetch } = useDatos<Estado>(ruta, { efimera: true })
  const recargar = useCallback(() => void cliente.invalidateQueries({ queryKey: [ruta] }), [ruta])
  if (error) return <ErrorCarga error={error} reintentar={refetch} className="min-h-dvh" />
  if (!data) return <CargaInicial />
  if (data.en_curso) return <Examen key={data.id} intento={data} recargar={recargar} />
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <VerResultado r={data} />
      <div className="mt-6 flex flex-wrap gap-3">
        {data.tipo === 'pretest' && <Button asChild size="lg"><Link to="/ruta">Ver mi ruta personalizada</Link></Button>}
        {(data.tipo === 'postest' || data.tipo === 'retencion') && <Button asChild size="lg"><Link to="/progreso">Ver mi evolución</Link></Button>}
        <Button asChild size="lg" variant="outline"><Link to="/">Ir al inicio</Link></Button>
      </div>
    </main>
  )
}
