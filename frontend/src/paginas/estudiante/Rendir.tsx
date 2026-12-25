import { ArrowRight, Check, CloudOff, CloudUpload, Timer } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Enunciado, Respuesta, respondida, type Valor } from '@/comun/Respuesta'
import { TiempoActivo } from '@/comun/tiempo'
import { Barra, useConfirmar } from '@/comun/bloques'
import { CargaInicial, ErrorCarga, Girando } from '@/comun/estados'
import { ErrorApi, api } from '@/lib/api'
import { cliente, refrescar, useAccion, useDatos } from '@/lib/datos'
import { minutos, reloj } from '@/lib/formato'
import type { PreguntaPublica, Resultado } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { MisRespuestas } from './Respuestas'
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
    <p className={cn('flex shrink-0 items-center gap-1.5 tabular-nums lg:order-1 lg:text-lg', poco && 'bg-aviso-suave px-2.5 font-semibold text-aviso')}>
      {poco && <Timer className="size-4.5" aria-hidden />}Quedan <strong>{poco ? reloj(quedan) : minutos(Math.ceil(quedan / 60))}</strong>
      <span className="sr-only" role="status">{poco ? 'Quedan menos de cinco minutos' : ''}</span>
    </p>
  )
}

const GUARDADO = {
  guardado: { icono: Check, texto: 'Guardado', tono: 'text-exito' },
  guardando: { icono: CloudUpload, texto: 'Guardando…', tono: 'text-muted-foreground' },
  sin_conexion: { icono: CloudOff, texto: 'Sin conexión: se guardará al volver', tono: 'text-aviso' },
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
      <div className="grid gap-4">
        <dl className="grid grid-cols-3 gap-0.75">
          {[[hechas, 'respondidas', 'bg-exito-suave'], [total - hechas, 'en blanco', 'bg-muted'], [marcadas, 'marcadas', 'bg-aviso-suave']].map(([n, texto, fondo]) => (
            <div key={texto} className={cn('flex flex-col-reverse px-3.5 py-3 max-sm:px-2.5', fondo)}>
              <dt className="text-[0.95rem] leading-5">{texto}</dt>
              <dd className="font-heading text-[1.75rem] leading-9 font-black [font-stretch:125%]">{n}</dd>
            </div>
          ))}
        </dl>
        <p>{hechas < total && 'Las que dejes en blanco no suman. '}Después de entregar no podrás cambiar tus respuestas.</p>
      </div>
    ),
    aceptar: 'Entregar', cancelar: 'Seguir revisando', alAceptar: () => entregar(),
  })
  const { icono: Nube, texto: textoNube, tono } = GUARDADO[estado]
  const noEsNumero = !p.alternativas.length && actual.valor.trim() !== '' && !/\d/.test(actual.valor)

  const contestada = respondida(actual)
  const donde = `Pregunta ${indice + 1} de ${total}`

  return (
    <div data-rol="estudiante" className="[--control:3rem]">
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 bg-background px-5 pt-4 pb-3 lg:min-h-20 lg:gap-x-8 lg:px-10 lg:py-4">
        <p className="min-w-0 flex-1 font-bold break-words max-lg:line-clamp-2 lg:max-w-[38%] lg:flex-none lg:font-heading lg:text-xl lg:font-extrabold lg:[font-stretch:125%]">{intento.titulo}</p>
        <Reloj limite={limite} alTerminar={vencer} />
        <Barra valor={(100 * (indice + 1)) / total} color="var(--foreground)" etiqueta={donde} className="h-3.5 w-full lg:hidden" />
        <p aria-hidden className="text-[0.95rem] lg:hidden">{donde}</p>
        <p role="status" className={cn('flex items-center gap-1.5 text-[0.95rem] font-semibold lg:text-base', tono)}><Nube className="size-4.5 shrink-0" strokeWidth={2.8} aria-hidden />{textoNube}</p>
        <Button variant="outline" onClick={pedirEntrega} disabled={entrega.isPending} className="order-1 px-5 text-base max-lg:hidden">{entrega.isPending && <Girando />} Entregar</Button>
      </header>
      <main id="contenido" className="grid lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.3fr)_minmax(0,23rem)]">
        <section className="min-w-0 bg-portada px-5 pt-5.5 pb-6.5 text-portada-texto lg:row-span-2 lg:p-11 xl:row-span-1 xl:px-12">
          <h1 ref={titulo} tabIndex={-1} className="mb-3 w-fit text-[1.05rem] font-bold [font-stretch:100%] max-lg:sr-only">{donde}</h1>
          <Enunciado pregunta={p} />
        </section>
        <section aria-label="Tu respuesta" className="grid min-w-0 content-start gap-3 p-5 lg:px-11 lg:py-10">
          <div key={p.id}>
            <Respuesta pregunta={p} valor={actual} alCambiar={(v) => poner(v, p.alternativas.length ? 0 : 700)} />
            {noEsNumero && <p className="mt-2 font-semibold text-aviso">Escribe un número para que tu respuesta pueda calificarse.</p>}
          </div>
          {contestada
            ? <Button variant="link" className="w-fit px-0 text-base text-foreground max-lg:mx-auto" onClick={() => poner({ alternativa: null, valor: '' })}>Borrar respuesta</Button>
            : indice < total - 1 && <Button variant="link" className="w-fit px-0 text-base text-foreground max-lg:mx-auto lg:hidden" onClick={() => ir(indice + 1)}>No la sé todavía</Button>}
          <div className="grid grid-cols-[1fr_1.5fr] gap-2.5 max-lg:*:h-15 lg:mt-2 lg:flex lg:flex-wrap lg:*:h-13">
            <Button variant="outline" aria-pressed={actual.marcada} className="px-5 text-[1.05rem] max-lg:col-span-2 max-lg:h-12! aria-pressed:bg-foreground aria-pressed:text-background" onClick={() => poner({ marcada: !actual.marcada })}>{actual.marcada ? 'Marcada para revisar' : 'Marcar para revisar'}</Button>
            <Button variant="outline" disabled={indice === 0} className="px-5 text-[1.05rem] lg:-order-1" onClick={() => ir(indice - 1)}>Anterior</Button>
            {indice < total - 1
              ? <Button className="justify-between px-5 text-[1.05rem] lg:w-full" onClick={() => ir(indice + 1)}>Siguiente <ArrowRight className="size-6" /></Button>
              : <Button className="justify-between px-5 text-[1.05rem] lg:w-full" onClick={pedirEntrega} disabled={entrega.isPending}>Entregar {entrega.isPending ? <Girando /> : <ArrowRight className="size-6" />}</Button>}
          </div>
        </section>
        <nav aria-label="Preguntas" className="min-w-0 content-start border-t-3 border-foreground px-5 pt-5 pb-10 lg:border-t-0 lg:px-11 xl:py-10 xl:pr-10 xl:pl-0">
          <p className="text-[1.1rem] font-bold">{hechas} de {total} respondidas</p>
          <p className="mt-1 text-[0.95rem] leading-snug text-muted-foreground">El asterisco indica una pregunta marcada para revisar{marcadas > 0 && `: tienes ${marcadas}`}.</p>
          <ol className="mt-3.5 grid grid-cols-6 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
            {intento.preguntas.map((x, i) => {
              const r = respuestas[x.id]
              return (
                <li key={x.id}>
                  <button
                    type="button" onClick={() => ir(i)} aria-current={i === indice ? 'true' : undefined}
                    aria-label={`Pregunta ${i + 1}, ${respondida(r) ? 'respondida' : 'sin responder'}${r.marcada ? ', marcada' : ''}`}
                    className={cn('h-11 w-full border-2 border-input text-[0.95rem] font-bold', respondida(r) && 'bg-ring text-card', i === indice && 'border-foreground bg-maiz text-[#10262b]')}
                  >
                    {i + 1}{r.marcada && '*'}
                  </button>
                </li>
              )
            })}
          </ol>
          <Button variant="outline" onClick={pedirEntrega} disabled={entrega.isPending} className="mt-5 w-full text-base lg:hidden">{entrega.isPending && <Girando />} Entregar</Button>
          <div className="mt-4 hidden lg:block"><TiempoActivo contexto="evaluacion" inicial={cliente.getQueryData<{ minutos_hoy: number }>(['/mi/inicio'])?.minutos_hoy ?? 0} /></div>
        </nav>
      </main>
      {dialogo}
    </div>
  )
}

/** `enMarco`: dibuja con el menú todo lo que no es un examen en curso. */
export default function Rendir({ enMarco }: { enMarco: (pagina: ReactNode) => ReactNode }) {
  const { id, vista } = useParams()
  const ruta = `/mi/intentos/${id}`
  const { data, error, refetch } = useDatos<Estado>(ruta, { efimera: true })
  const recargar = useCallback(() => void cliente.invalidateQueries({ queryKey: [ruta] }), [ruta])
  if (error) return enMarco(<ErrorCarga error={error} reintentar={refetch} />)
  if (!data) return <CargaInicial />
  if (data.en_curso) return <Examen key={data.id} intento={data} recargar={recargar} />
  if (vista === 'respuestas' && data.respuestas) return enMarco(<MisRespuestas r={data} respuestas={data.respuestas} />)
  return enMarco(
        <VerResultado r={data}>
          {data.tipo === 'pretest' && <Button asChild size="lg"><Link to="/ruta">Ir a mi ruta <ArrowRight /></Link></Button>}
          {(data.tipo === 'postest' || data.tipo === 'retencion') && <Button asChild size="lg"><Link to="/progreso">Ver mi evolución <ArrowRight /></Link></Button>}
          {data.respuestas && <Button asChild size="lg"><Link to={`/rendir/${data.id}/respuestas`}>Ver mis respuestas <ArrowRight /></Link></Button>}
          <Button asChild size="lg" variant="outline"><Link to="/">Ir al inicio</Link></Button>
        </VerResultado>,
  )
}
