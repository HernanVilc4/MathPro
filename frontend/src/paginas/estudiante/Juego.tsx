import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CircleAlert, Eraser, Lightbulb, RefreshCw, Undo2, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado } from '@/comun/bloques'
import { celebrar } from '@/comun/celebrar'
import { CodigoDesempeno, competenciaDe } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { type ErrorApi, api } from '@/lib/api'
import { refrescar, useAccion, useDatos } from '@/lib/datos'
import { plural } from '@/lib/formato'
import type { InsigniaNueva, Solucion as DatosSolucion } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { nombreNivel, recuperar, seCumple, usadas, type Colocadas, type PreguntaJuego, type Tablero } from './crucigrama'
import { Estrellas } from './Estrellas'
import { HILO, TELA } from './telas'
import { Manto, type DatosCamino } from './Manto'

const GUARDADO = 'crucinumeros'
const letra = (i: number) => 'ABCDEFGH'[i]
/** Esquinas en escalón. Va dentro del botón: recortarlo a él taparía el contorno del foco. */
const ESCALON = '[clip-path:polygon(0_6px,6px_6px,6px_0,calc(100%-6px)_0,calc(100%-6px)_6px,100%_6px,100%_calc(100%-6px),calc(100%-6px)_calc(100%-6px),calc(100%-6px)_100%,6px_100%,6px_calc(100%-6px),0_calc(100%-6px))]'
const LLUVIA = Array.from({ length: 28 }, (_, i): CSSProperties => ({
  left: `${(i * 37) % 100}%`, width: 10 + (i % 3) * 5, height: 10 + (i % 3) * 5, background: ['#ad4e06', '#ffffff', '#07424d', '#a3154a'][i % 4],
  animationDuration: `${1.8 + (i % 5) * 0.35}s`, animationDelay: `${(i % 7) * 0.18}s`,
}))

function Pregunta({ p, i }: { p: PreguntaJuego; i: number }) {
  return (
    <div
      role="region" tabIndex={0} aria-label={`Pregunta ${letra(i)}`} style={{ borderColor: TELA[competenciaDe(p.desempeno)] }}
      className="grid max-h-[max(17rem,calc(100dvh-24rem))] content-start gap-3 overflow-y-auto border-y-12 bg-card px-4 py-3 text-foreground [--ring:#0a6675] focus-visible:-outline-offset-3 motion-safe:max-lg:animate-[voltear_.3s_ease-out] lg:max-h-[max(17rem,calc(100dvh-29rem))] dark:[--ring:#4fc3d4]"
    >
      <div className="flex flex-wrap items-center gap-x-3">
        <h2 className="text-xl font-black">Pregunta {letra(i)}</h2><CodigoDesempeno codigo={p.desempeno} />
        {p.leccion && <Link to={`/lecciones/${p.leccion}`} className="ml-auto flex min-h-11 items-center font-semibold underline underline-offset-3">Repasar la lección</Link>}
      </div>
      <Texto>{p.enunciado}</Texto>
      {p.visual && <Visual datos={p.visual} />}
      <p className="text-[0.95rem]">Tu respuesta{p.unidad && ` (en ${p.unidad})`} va en la casilla {letra(i)}.</p>
    </div>
  )
}

function Accion({ icono: Icono, texto, ...resto }: { icono: LucideIcon; texto: string; 'aria-label'?: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="grid h-13 flex-auto place-content-center justify-items-center gap-0.5 text-[0.82rem] leading-4 font-semibold hover:bg-white/10 disabled:text-[#8fc4cc] disabled:hover:bg-transparent" {...resto}>
      <Icono className="size-5.5" aria-hidden />{texto}
    </button>
  )
}

interface Cierre { correcto: true; estrellas: number; xp: number; insignias: InsigniaNueva[]; soluciones: DatosSolucion[] }
type Resultado = Cierre | { correcto: false; mal: number[]; errores: number }

function Superado({ t, r, repetir }: { t: Tablero; r: Cierre; repetir: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null)
  // El botón «Comprobar» desaparece: el foco pasa al resultado, que así también se anuncia.
  useEffect(() => { window.scrollTo(0, 0); titulo.current?.focus({ preventScroll: true }) }, [])
  return (
    <>
      <section className="sangre relative grid min-h-[min(34rem,75dvh)] place-content-center justify-items-center gap-4 overflow-hidden bg-maiz py-10 text-center text-[#10262b] [--ring:#10262b] motion-safe:animate-[tejer-abajo_.5s_steps(12)]">
        {LLUVIA.map((estilo, i) => <span key={i} aria-hidden style={estilo} className="absolute -top-8 motion-reduce:hidden motion-safe:animate-[llover_2s_steps(40)_2_both]" />)}
        <Estrellas n={r.estrellas} className="relative gap-2 [&_svg]:size-17" />
        <h2 ref={titulo} tabIndex={-1} className="relative text-[2.4rem] leading-[1.05] font-black tracking-tight outline-none lg:text-[3.2rem]">¡Nivel {t.nivel} superado!</h2>
        <p className="relative max-w-md text-lg">{r.estrellas === 3 ? 'Sin pistas ni errores.' : 'Repítelo sin pistas ni errores para ganar las tres estrellas.'}{r.xp > 0 && <> Ganaste <strong>{r.xp} puntos</strong>.</>}</p>
        <div className="relative flex flex-wrap justify-center gap-2.5">
          <Button asChild size="lg" className="bg-[#10262b] text-white"><Link to={`/juego/${t.nivel + 1}`}>Siguiente nivel <ArrowRight /></Link></Button>
          <Button size="lg" variant="outline" className="border-[#10262b] text-[#10262b] hover:bg-white/40" onClick={repetir}>Repetir</Button>
          <Button asChild size="lg" variant="outline" className="border-[#10262b] text-[#10262b] hover:bg-white/40"><Link to="/juego">Ver mi manto</Link></Button>
        </div>
      </section>
      {t.preguntas.map((p, i) => (
        <details key={i} className="mt-4 border-2 bg-card p-4">
          <summary className="min-h-8 cursor-pointer font-bold">Cómo se resolvía la pregunta {letra(i)}</summary>
          <div className="mt-3 grid gap-4"><Texto>{p.enunciado}</Texto>{p.visual && <Visual datos={p.visual} />}<Solucion solucion={r.soluciones[i]} /></div>
        </details>
      ))}
    </>
  )
}

function Partida({ t, cambiar }: { t: Tablero; cambiar: (otro: boolean) => void }) {
  const [colocadas, setColocadas] = useState<Colocadas>(() => recuperar(localStorage.getItem(GUARDADO), t))
  const [antes, setAntes] = useState<Colocadas[]>([])
  const [casilla, setCasilla] = useState<number | null>(null)
  const [ficha, setFicha] = useState<number | null>(null)
  const [abierta, setAbierta] = useState(0)
  const [mal, setMal] = useState<number[]>([])
  const [aviso, setAviso] = useState('')
  const [viendo, setViendo] = useState(false) // solo en el celular: la pregunta ocupa el lugar del tablero
  const [ultima, setUltima] = useState<string | null>(null)
  const [errores, setErrores] = useState(t.errores)
  const [cierre, setCierre] = useState<Cierre | null>(null)
  useEffect(() => { localStorage.setItem(GUARDADO, JSON.stringify({ id: t.id, colocadas })) }, [t.id, colocadas])

  const cumplidas = (c: Colocadas) => t.ecuaciones.filter((e) => seCumple(e, t.casillas, c)).length
  const poner = (nuevas: Colocadas) => {
    const cerro = cumplidas(nuevas) - cumplidas(colocadas)
    setAntes((a) => [...a, colocadas]); setColocadas(nuevas); setCasilla(null); setFicha(null); setMal([]); setViendo(false)
    setUltima(Object.keys(nuevas).find((i) => nuevas[Number(i)] !== colocadas[Number(i)]) ?? null)
    setAviso(cerro > 1 ? `¡Doble! Cerraste ${cerro} operaciones de una.` : cerro === 1 ? '¡Bien! Cerraste una operación.' : '')
  }
  const cuerpo = { tablero: t.id, colocadas }
  const comprobar = useAccion(() => api.post<Resultado>(`/mi/juego/${t.nivel}/comprobar`, cuerpo), {
    alTerminar: (r) => {
      if (!r.correcto) { setMal(r.mal); setErrores(r.errores); setViendo(false); return }
      localStorage.removeItem(GUARDADO)
      setCierre(r)
      celebrar({ insignias: r.insignias }) // los puntos se leen en la misma pantalla
      void refrescar('/mi/juego', '/mi/inicio', '/mi/logros', '/mi/progreso')
    },
  })
  const pista = useAccion(() => api.post<{ casilla: number; colocadas: Colocadas }>(`/mi/juego/${t.nivel}/pista`, { ...cuerpo, casilla }), {
    alTerminar: (r) => { poner(r.colocadas); setAviso(`Pista: pusimos el ${r.colocadas[r.casilla]} en su lugar.`) },
  })
  const ocupado = comprobar.isPending || pista.isPending

  if (cierre) return <Superado t={t} r={cierre} repetir={() => cambiar(false)} />

  const usada = usadas(t.fichas, colocadas)
  const vacias = t.casillas.filter((c) => c.valor === null).length
  const llenas = Object.keys(colocadas).length
  const estados = t.ecuaciones.map((e) => seCumple(e, t.casillas, colocadas))
  const fallidas = estados.filter((e) => e === false).length
  const casillaDe = (p: number) => t.casillas.findIndex((c) => c.pregunta === p)
  const elegirPregunta = (p: number) => {
    const i = casillaDe(p)
    setAbierta(p); setFicha(null); setCasilla(i in colocadas ? null : i); setAviso('')
  }
  const tocarCasilla = (i: number) => {
    const { pregunta } = t.casillas[i]
    if (pregunta !== null) setAbierta(pregunta)
    if (ficha !== null) poner({ ...colocadas, [i]: t.fichas[ficha] })
    else { setCasilla(casilla === i ? null : i); setAviso('') }
  }
  const tocarFicha = (i: number) => {
    if (usada[i] || ocupado) return
    if (casilla !== null) poner({ ...colocadas, [casilla]: t.fichas[i] })
    else { setFicha(ficha === i ? null : i); setAviso('') }
  }
  // Un número largo se achica para caber; `cqw` mide el ancho del tablero.
  const letraDe = (v: string) => ({ fontSize: `${((v.length <= 2 ? 0.46 : v.length === 3 ? 0.4 : 0.34) * 100) / t.columnas}cqw` })
  const lugar = (x: number, y: number): CSSProperties => ({ gridColumn: x + 1, gridRow: y + 1 })
  const signo = 'relative grid place-items-center font-extrabold'
  const activa = t.preguntas[abierta]
  const pedida = casilla === null ? null : t.casillas[casilla].pregunta
  const faltan = vacias - llenas
  const alerta = mal.length > 0 || (fallidas > 0 && !aviso)
  const mensaje = mal.length > 0 ? 'Casi. Revisa las casillas marcadas.'
    : aviso && faltan > 0 ? aviso
      : fallidas > 0 ? `${plural(fallidas, 'operación no se cumple', 'operaciones no se cumplen')}. Busca el signo ≠.`
        : faltan === 0 ? '¡Tablero lleno! Toca «Comprobar».'
          : pedida !== null ? `Lee la pregunta ${letra(pedida)} y toca la ficha con tu respuesta.`
            : casilla !== null ? 'Ahora toca la ficha que va ahí.'
              : ficha !== null ? 'Ahora toca la casilla donde va.'
                : `Toca una casilla y luego una ficha. ${faltan === 1 ? 'Falta 1.' : `Faltan ${faltan}.`}`

  return (
    <div
      style={{ '--llena': t.desempeno ? HILO[competenciaDe(t.desempeno.codigo)] : HILO.C1, '--columnas': t.columnas, '--filas': t.filas } as CSSProperties}
      className="sangre -mb-8 grid min-h-[calc(100dvh-4rem)] content-start items-start gap-x-10 gap-y-2.5 bg-petroleo pb-4 text-white [--ring:#ffffff] lg:-mb-10 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,28rem)] lg:grid-rows-[auto_auto_1fr] lg:gap-y-4 lg:pb-10"
    >
      <div className={cn('bg-[repeating-linear-gradient(90deg,#ffffff0f_0_3px,transparent_3px_13px)] py-2 max-lg:-mx-(--margen) max-lg:px-3.5 lg:row-span-3 lg:grid lg:place-items-center lg:self-stretch lg:py-6', viendo && 'max-lg:hidden')}>
        {/* El tablero se achica según el alto para que las fichas quepan debajo, pero sus casillas no bajan de 34 px. */}
        <div className="@container mx-auto w-full max-w-[min(var(--columnas)*3.6rem,max(var(--columnas)*2.15rem,(100dvh-23.5rem)*var(--columnas)/var(--filas)))] motion-safe:max-lg:animate-[voltear_.3s_ease-out] lg:max-w-[min(var(--columnas)*4rem,max(var(--columnas)*2.75rem,(100dvh-9rem)*var(--columnas)/var(--filas)))]">
          <div role="group" aria-label="Tablero" className="grid" style={{ gridTemplateColumns: `repeat(${t.columnas}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${t.filas}, minmax(0, 1fr))`, aspectRatio: `${t.columnas} / ${t.filas}` }}>
            {t.ecuaciones.map(([a, , , r], n) => {
              if (!estados[n]) return null
              const [A, R] = [t.casillas[a], t.casillas[r]]
              const lado = A.y === R.y
              return (
                <span
                  key={`h${n}`} aria-hidden
                  style={{ gridColumn: `${A.x + 1} / ${R.x + 2}`, gridRow: `${A.y + 1} / ${R.y + 2}`, backgroundImage: `repeating-linear-gradient(${lado ? 90 : 0}deg, #ffc02e 0 7px, #e0457f 7px 11px, #ffc02e 11px 18px, #ffffff 18px 22px)` }}
                  className={lado ? 'h-[46%] self-center motion-safe:animate-[tejer-lado_.45s_steps(10)]' : 'w-[46%] justify-self-center motion-safe:animate-[tejer-abajo_.45s_steps(10)]'}
                />
              )
            })}
            {t.casillas.map((c, i) => {
              const v = c.valor ?? colocadas[i]
              const base = 'relative grid size-full min-w-0 place-items-center font-heading font-extrabold'
              if (c.valor !== null) return <div key={i} style={{ ...lugar(c.x, c.y), ...letraDe(c.valor) }} className={cn(base, 'bg-white text-[#10262b]', c.valor.length > 3 && '[font-stretch:75%]')}>{c.valor}</div>
              const error = mal.includes(i)
              const elegida = casilla === i
              const pregunta = c.pregunta !== null
              return (
                <button
                  key={i} type="button" onClick={() => tocarCasilla(i)} aria-pressed={elegida} disabled={ocupado}
                  aria-label={`Casilla de la fila ${c.y / 2 + 1}, columna ${c.x / 2 + 1}${pregunta ? `, pregunta ${letra(c.pregunta!)}` : ''}: ${v ?? 'vacía'}${error ? ', revisar' : ''}`}
                  style={{ ...lugar(c.x, c.y), ...letraDe(v ?? ''), ...(pregunta && !v && !elegida && { background: TELA[competenciaDe(t.preguntas[c.pregunta!].desempeno)] }) }}
                  className={cn(
                    base, 'border-3 focus-visible:z-20',
                    elegida ? 'z-10 border-white bg-maiz text-[#10262b] motion-safe:animate-[latir_1.2s_steps(4)_infinite]'
                      : error ? 'border-[#7a4300] bg-[#ffefc9] text-[#7a4300]'
                        : v ? 'border-(--llena) bg-(--llena) text-[#10262b]'
                          : pregunta ? 'border-white' : 'border-dashed border-[#8fc4cc] bg-[#0a5563]',
                    v && v.length > 3 && '[font-stretch:75%]', ficha !== null && !v && 'border-solid border-maiz',
                    v && ultima === String(i) && !elegida && 'motion-safe:animate-[caer_.32s_steps(6)]',
                  )}
                >
                  {v ?? (pregunta && letra(c.pregunta!))}
                  {pregunta && v && <span aria-hidden className="absolute top-0 left-0 px-[0.15em] leading-none" style={{ fontSize: `${24 / t.columnas}cqw` }}>{letra(c.pregunta!)}</span>}
                  {error && <CircleAlert aria-hidden className="absolute right-0 bottom-0 size-[34%] bg-[#ffefc9]" />}
                </button>
              )
            })}
            {t.ecuaciones.flatMap(([a, op, b, r], n) => {
              const [A, B, R] = [t.casillas[a], t.casillas[b], t.casillas[r]]
              const estado = estados[n]
              const tono = 'grid min-w-[1.25em] place-items-center leading-[1.25]'
              return [
                <span key={`o${n}`} className={signo} style={{ ...lugar((A.x + B.x) / 2, (A.y + B.y) / 2), ...letraDe('') }}><span className={cn(tono, estado && 'bg-maiz text-[#10262b]')}>{op === '-' ? '−' : op}</span></span>,
                <span key={`i${n}`} className={signo} style={{ ...lugar((B.x + R.x) / 2, (B.y + R.y) / 2), ...letraDe('') }}><span className={cn(tono, estado && 'bg-maiz text-[#10262b]', estado === false && 'bg-[#ffefc9] text-[#7a4300]')}>{estado === false ? '≠' : '='}</span></span>,
              ]
            })}
          </div>
        </div>
      </div>
      {activa && (
        <>
          <div className={cn('min-w-0 lg:order-1 lg:-mt-4', !viendo && 'max-lg:hidden')}><Pregunta key={abierta} p={activa} i={abierta} /></div>
          <div className="flex items-center justify-between gap-2 py-1.5 max-lg:-mx-(--margen) max-lg:px-3.5 lg:px-2" style={{ background: TELA[competenciaDe(activa.desempeno)] }}>
            <div role="group" aria-label="Elegir pregunta" className="flex gap-1.5">
              {t.preguntas.map((_, i) => {
                const lista = casillaDe(i) in colocadas
                return (
                  <button
                    key={i} type="button" aria-pressed={abierta === i} aria-label={`Pregunta ${letra(i)}${lista ? ', respondida' : ''}`} onClick={() => { elegirPregunta(i); setViendo(true) }}
                    className={cn('relative size-12 border-2 border-white text-xl font-extrabold focus-visible:-outline-offset-6', abierta === i && 'bg-white text-[#10262b] [--ring:#10262b]')}
                  >{letra(i)}{lista && <span aria-hidden className="absolute top-1 right-1 size-2 bg-current" />}</button>
                )
              })}
            </div>
            <button type="button" aria-expanded={viendo} onClick={() => { if (!viendo) elegirPregunta(abierta); setViendo(!viendo) }} className="h-12 bg-white px-3.5 font-extrabold text-[#10262b] [--ring:#10262b] focus-visible:-outline-offset-6 lg:hidden">{viendo ? 'Ver tablero' : 'Ver pregunta'}</button>
          </div>
        </>
      )}
      <div className="grid min-w-0 gap-2.5 max-lg:-mx-1.5 lg:order-2 lg:gap-4">
        <div className="flex min-h-11 items-center justify-between gap-3 leading-5.5 font-semibold">
          <p role="status" className={cn('flex gap-2', alerta && 'text-[#ffd27a]')}>{alerta && <CircleAlert className="size-5 shrink-0" aria-hidden />}{mensaje}</p>
          <span className="shrink-0 text-right text-[0.9rem] leading-4.5">Tejidas<br />{estados.filter(Boolean).length} de {estados.length}</span>
        </div>
        <div role="group" aria-label="Fichas" className="grid grid-cols-6 gap-1.5">
          {t.fichas.map((f, i) => (
            <button
              key={i} type="button" onClick={() => tocarFicha(i)} aria-pressed={ficha === i} aria-disabled={usada[i] || ocupado} aria-label={`Ficha ${f}${usada[i] ? ', ya usada' : ''}`}
              className={cn('h-12 min-w-0 transition-transform focus-visible:z-10 focus-visible:outline-offset-0', ficha === i && '-translate-y-1.5')}
            >
              <span className={cn(
                'grid size-full place-items-center font-heading text-xl font-extrabold whitespace-nowrap', f.length > 3 && 'text-lg [font-stretch:75%]',
                usada[i] ? 'border-2 border-dashed border-[#8fc4cc] text-[#8fc4cc] line-through' : cn(ESCALON, 'text-[#10262b]', ficha === i ? 'bg-white' : 'bg-maiz'),
              )}>{f}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-0.5">
          <Accion icono={Undo2} texto="Deshacer" disabled={ocupado || !antes.length} onClick={() => { setColocadas(antes[antes.length - 1]); setAntes(antes.slice(0, -1)); setMal([]); setAviso('') }} />
          <Accion icono={Eraser} texto="Quitar" disabled={ocupado || casilla === null || !(casilla in colocadas)} onClick={() => poner(Object.fromEntries(Object.entries(colocadas).filter(([i]) => Number(i) !== casilla)))} />
          <Accion icono={Lightbulb} texto="Pista" disabled={ocupado} onClick={() => pista.mutate()} />
          <Accion icono={RefreshCw} texto="Otro" aria-label="Otro tablero" disabled={ocupado} onClick={() => cambiar(true)} />
          <button
            type="button" disabled={ocupado || faltan > 0} onClick={() => comprobar.mutate()}
            className="ml-1 h-13 w-34 shrink-0 bg-maiz font-heading text-[1.05rem] font-black text-[#10262b] [font-stretch:110%] disabled:border-2 disabled:border-dashed disabled:border-[#8fc4cc] disabled:bg-transparent disabled:text-[#8fc4cc]"
          >Comprobar</button>
        </div>
        {errores >= 3 && <p className="bg-white/10 p-3">¿Muy difícil? Con «Otro» sale un tablero con menos casillas vacías.</p>}
      </div>
    </div>
  )
}

function Nivel({ nivel }: { nivel: string }) {
  const navegar = useNavigate()
  const abrir = (otro: boolean) => api.post<Tablero>(`/mi/juego/${nivel}`, { otro })
  // Abrir un nivel lo crea en el servidor; por eso no usa `useDatos`, que solo consulta.
  const consulta = useQuery<Tablero, ErrorApi>({ queryKey: ['juego', nivel], queryFn: () => abrir(false), staleTime: Infinity, gcTime: 0 })
  const [nuevo, setNuevo] = useState<Tablero | null>(null)
  const cambiar = useAccion((otro: boolean) => abrir(otro), { alTerminar: setNuevo })
  const t = nuevo ?? consulta.data
  useEffect(() => { document.title = `Nivel ${nivel} · MathPro` }, [nivel])
  return (
    <>
      <header className="sangre -mt-(--arriba) flex min-h-16 items-center gap-2 bg-petroleo text-white [--ring:#ffffff]">
        <button type="button" className="-ml-3 grid size-12 shrink-0 place-items-center hover:bg-white/10 focus-visible:-outline-offset-3" aria-label="Salir del nivel" onClick={() => navegar('/juego')}><X className="size-6.5" strokeWidth={2.8} aria-hidden /></button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl leading-6 font-black">Nivel {nivel}</h1>
          {t && <p className="text-[0.95rem] leading-5">{t.desempeno && `${t.desempeno.codigo} `}{nombreNivel(t)}</p>}
        </div>
      </header>
      {t ? <Partida key={t.id} t={t} cambiar={(otro) => cambiar.mutate(otro)} /> : <div className="pt-6"><Datos consulta={consulta}>{() => null}</Datos></div>}
    </>
  )
}

export default function Juego() {
  const { nivel } = useParams()
  const consulta = useDatos<DatosCamino>(nivel ? null : '/mi/juego')
  if (nivel) return <Nivel key={nivel} nivel={nivel} />
  return (
    <>
      <Encabezado titulo="Crucinúmeros">Cada nivel que superas teje un cuadro de tu manto.</Encabezado>
      <Datos consulta={consulta}>{(d) => <Manto d={d} />}</Datos>
    </>
  )
}
