import { ArrowLeft, ArrowRight, Check, Lightbulb, RotateCcw, Volume2, VolumeX, Wand2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Texto } from '@/comun/Texto'
import { competenciaDe } from '@/comun/competencias'
import { cn } from '@/lib/utils'
import type { Control, E, Escena } from './tipos'

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lleva cada número a su destino poco a poco: así todos los dibujos se mueven sin animarlos uno por uno. */
function useSuave(meta: E, ms: number) {
  const [s, setS] = useState(meta)
  const actual = useRef(meta)
  useEffect(() => {
    const de = actual.current
    const t0 = performance.now()
    let id = 0
    const cuadro = (t: number) => {
      const a = quieto() ? 1 : Math.min(1, (t - t0) / ms)
      const f = 1 - (1 - a) ** 3
      actual.current = Object.fromEntries(Object.keys(meta).map((k) => [k, (de[k] ?? meta[k]) + (meta[k] - (de[k] ?? meta[k])) * f]))
      setS(actual.current)
      if (a < 1) id = requestAnimationFrame(cuadro)
    }
    id = requestAnimationFrame(cuadro)
    return () => cancelAnimationFrame(id)
  }, [meta, ms])
  return s
}

/** Pasa el texto a palabras que se puedan leer en voz alta. */
export function hablado(t: string) {
  return t.replace(/\*\*/g, '').replace(/\$/g, '')
    .replace(/\\frac\s*\{([^{}]*)\}\{([^{}]*)\}/g, '$1 sobre $2').replace(/\\frac(\d)(\d)/g, '$1 sobre $2').replace(/\\overline\{([^}]*)\}/g, '$1 que se repite')
    .replace(/\\times|×/g, ' por ').replace(/\\div|÷/g, ' entre ').replace(/\\pi|π/g, ' pi ').replace(/\^2|²/g, ' al cuadrado').replace(/\^3|³/g, ' al cubo').replace(/−/g, ' menos ').replace(/≠/g, ' no es igual a ')
    .replace(/S\/\s?(\d+(?:[.,]\d+)*)/g, '$1 soles').replace(/%/g, ' por ciento').replace(/=/g, ' es igual a ').replace(/ : /g, ' es a ').replace(/¾/g, ' tres cuartos').replace(/[{}\\]/g, ' ').replace(/\s+/g, ' ').trim()
}
function useVoz() {
  const [habla, setHabla] = useState(false)
  const hay = 'speechSynthesis' in window
  useEffect(() => () => { if (hay) speechSynthesis.cancel() }, [hay])
  const callar = () => { if (hay) speechSynthesis.cancel(); setHabla(false) }
  const decir = (t: string) => {
    callar()
    const u = new SpeechSynthesisUtterance(hablado(t))
    const voces = speechSynthesis.getVoices()
    u.voice = voces.find((v) => v.lang === 'es-PE') ?? voces.find((v) => /^es-(MX|419|US|CO|CL|AR)/.test(v.lang)) ?? voces.find((v) => v.lang.startsWith('es')) ?? null
    u.lang = u.voice?.lang ?? 'es-PE'
    u.rate = 0.95
    u.onend = () => setHabla(false)
    u.onerror = () => setHabla(false)
    setHabla(true)
    speechSynthesis.speak(u)
  }
  return { hay, habla, decir, callar }
}

function Mando({ c, s, poner }: { c: Control; s: E; poner: (p: E) => void }) {
  if ('b' in c) return <Button variant="outline" className="h-13 border-2 border-foreground px-5 text-lg font-bold" disabled={c.no?.(s)} onClick={() => poner(c.hace(s))}>{c.b}</Button>
  if ('op' in c) {
    return (
      <div role="group" aria-label={c.t} className="flex w-full flex-wrap gap-2">
        {c.op.map(([v, t]) => <button key={v} type="button" aria-pressed={s[c.k] === v} onClick={() => poner({ [c.k]: v })} className={cn('min-h-12 cursor-pointer border-2 px-4 py-1.5 text-lg font-semibold', s[c.k] === v ? 'border-foreground bg-foreground text-background' : 'border-input bg-card hover:border-foreground')}>{t}</button>)}
      </div>
    )
  }
  const paso = c.paso ?? 1
  const mover = (d: number) => poner({ [c.k]: Math.min(c.max, Math.max(c.min, Math.round((s[c.k] + d) / paso) * paso)) })
  const boton = 'grid size-12 shrink-0 cursor-pointer place-items-center border-2 border-foreground bg-card text-2xl leading-none font-bold disabled:cursor-default disabled:opacity-35'
  return (
    <div className="grid w-full gap-1.5">
      <span className="flex items-baseline justify-between gap-3 text-lg"><span>{c.t}</span><strong className="tabular-nums">{c.ver ? c.ver(s[c.k], s) : s[c.k]}</strong></span>
      <span className="flex items-center gap-3">
        <button type="button" aria-label={`Bajar ${c.t}`} className={boton} disabled={s[c.k] <= c.min} onClick={() => mover(-paso)}>−</button>
        <input type="range" aria-label={c.t} min={c.min} max={c.max} step={paso} value={s[c.k]} onChange={(e) => poner({ [c.k]: Number(e.target.value) })} className="h-12 min-w-0 flex-1 cursor-pointer accent-(--t)" />
        <button type="button" aria-label={`Subir ${c.t}`} className={boton} disabled={s[c.k] >= c.max} onClick={() => mover(paso)}>+</button>
      </span>
    </div>
  )
}

function Paso({ escena: x, hecha, alLograr }: { escena: Escena; hecha: boolean; alLograr: () => void }) {
  const [r, setR] = useState<E>(() => (hecha && x.sol ? { ...x.e, ...x.sol } : (x.e ?? {})))
  const [ms, setMs] = useState(280)
  const [elegida, setElegida] = useState<number | null>(null)
  const s = useSuave(r, ms)
  const voz = useVoz()
  const logrado = x.op ? elegida !== null && !!x.op[elegida][2] : x.ok ? x.ok(r) : true
  const ya = useRef(false)
  useEffect(() => { if (logrado && !ya.current) { ya.current = true; alLograr() } }, [logrado, alLograr])
  const turno = useRef(0)
  useEffect(() => () => clearTimeout(turno.current), [])
  const poner = (p: E) => { clearTimeout(turno.current); setMs(280); setR((a) => ({ ...a, ...p })) }
  /** Resuelve la escena poco a poco, pasando por los mismos valores que pasaría el estudiante. */
  const mostrar = () => {
    clearTimeout(turno.current)
    const e = x.e ?? {}
    const fin = { ...e, ...x.sol }
    const claves = Object.keys(fin)
    const paso = (k: string) => x.c?.reduce((a, c) => ('min' in c && c.k === k ? (c.paso ?? 1) : a), 1) ?? 1
    const enteros = claves.every((k) => Number.isInteger((fin[k] - e[k]) / paso(k)))
    const n = enteros ? Math.min(8, Math.max(1, ...claves.map((k) => Math.abs(fin[k] - e[k]) / paso(k)))) : 1
    const dura = Math.max(320, Math.min(1500, 3000 / n))
    const ir = (i: number) => {
      setMs(n === 1 ? 1700 : dura * 0.8)
      setR(i === n ? fin : Object.fromEntries(claves.map((k) => [k, e[k] + Math.round(((fin[k] - e[k]) * i) / n / paso(k)) * paso(k)])))
      if (i < n) turno.current = window.setTimeout(() => ir(i + 1), dura)
    }
    ir(1)
  }
  const leer = [x.t, x.haz && !logrado ? x.haz : '', logrado && x.i ? x.i : ''].join(' ')
  return (
    <div className="grid items-start gap-5 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] @3xl:gap-8">
      <div className="grid gap-4 @3xl:col-start-2 @3xl:row-start-1">
        <div className="flex items-start gap-3">
          <Texto className="min-w-0 flex-1 text-xl leading-snug sm:text-2xl">{x.t}</Texto>
          {voz.hay && <button type="button" aria-label={voz.habla ? 'Detener la voz' : 'Escuchar'} onClick={() => (voz.habla ? voz.callar() : voz.decir(leer))} className="grid size-12 shrink-0 cursor-pointer place-items-center border-2 border-input hover:border-foreground">{voz.habla ? <VolumeX className="size-6" aria-hidden /> : <Volume2 className="size-6" aria-hidden />}</button>}
        </div>
        {x.haz && <p className={cn('border-l-8 border-l-maiz bg-muted px-4 py-3 text-lg font-semibold', logrado && 'border-l-exito')}><Texto linea>{x.haz}</Texto></p>}
      </div>
      <div className="grid min-h-64 place-items-center overflow-hidden border-2 border-foreground bg-card @3xl:col-start-1 @3xl:row-span-2 @3xl:row-start-1 @3xl:min-h-80">{x.v(s, r)}</div>
      <div className="grid gap-4 @3xl:col-start-2 @3xl:row-start-2">
        {x.c && <div className="flex flex-wrap gap-3">{x.c.map((c, i) => <Mando key={i} c={c} s={r} poner={poner} />)}</div>}
        {x.op && (
          <ul className="grid gap-2.5">
            {x.op.map(([t, porque, bien], i) => (
              <li key={t}>
                <button type="button" aria-pressed={elegida === i} onClick={() => setElegida(i)} className={cn('w-full cursor-pointer border-2 px-4 py-3 text-left text-lg font-semibold', elegida === i ? (bien ? 'border-exito bg-exito-suave' : 'border-aviso bg-aviso-suave') : 'border-input bg-card hover:border-foreground')}>
                  <Texto linea>{t}</Texto>
                  {elegida === i && <span className="mt-1.5 block text-base leading-snug font-normal" role="status"><strong>{bien ? '¡Eso es! ' : 'Todavía no. '}</strong><Texto linea>{porque}</Texto></span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div aria-live="polite">{x.i && logrado && <p className="flex gap-3 bg-exito-suave p-4 text-lg leading-snug"><Lightbulb className="mt-0.5 size-6 shrink-0 text-exito" aria-hidden /><span><Texto linea>{x.i}</Texto></span></p>}</div>
        {x.sol && !logrado && <button type="button" onClick={mostrar} className="flex min-h-12 cursor-pointer items-center gap-2 justify-self-start text-lg font-semibold underline underline-offset-4"><Wand2 className="size-5" aria-hidden />Muéstrame cómo</button>}
      </div>
    </div>
  )
}

/**
 * Explicación que se entiende haciendo: cada escena dice una idea, pide mover algo y muestra qué pasó.
 * Quien se traba usa «Muéstrame cómo», y quien prefiere oír, «Escuchar». Cierra con una pregunta y un repaso.
 */
export function Explicacion({ codigo, escenas, alTerminar }: { codigo: string; escenas: Escena[]; alTerminar?: () => void }) {
  const [i, setI] = useState(0)
  const [hechas, setHechas] = useState<number[]>([])
  const caja = useRef<HTMLDivElement>(null)
  const ir = (n: number) => { setI(n); caja.current?.focus({ preventScroll: true }); caja.current?.scrollIntoView({ block: 'nearest' }); if (n === escenas.length) alTerminar?.() }
  const fin = i === escenas.length
  return (
    <div ref={caja} tabIndex={-1} role="group" aria-label={fin ? 'Lo que descubriste' : `Parte ${i + 1} de ${escenas.length}`} className="@container grid scroll-mt-20 grid-cols-1 gap-5" style={{ '--t': `var(--${competenciaDe(codigo).toLowerCase()})` } as React.CSSProperties}>
      <ol aria-label="Partes de la explicación" className="flex gap-1.5">
        {escenas.map((_, n) => {
          const lista = hechas.includes(n)
          return <li key={n} className="flex-1"><button type="button" aria-label={`Parte ${n + 1} de ${escenas.length}${lista ? ', lista' : ''}`} aria-current={n === i ? 'step' : undefined} disabled={!lista && n !== i && !hechas.includes(n - 1)} onClick={() => ir(n)} className="grid h-11 w-full cursor-pointer content-center disabled:cursor-default"><span className={cn('block w-full border-2 border-foreground', n === i ? 'h-5' : 'h-3', lista ? 'bg-(--t)' : n === i ? 'bg-maiz' : 'bg-transparent opacity-40')} /></button></li>
        })}
      </ol>
      {fin ? (
        <section className="grid gap-5">
          <h3 className="font-heading text-3xl font-extrabold">Lo que descubriste</h3>
          <ol className="grid gap-3 sm:grid-cols-2">{escenas.filter((e) => e.i).map((e, n) => <li key={n} className="flex gap-4 border-2 border-foreground bg-card p-4 text-lg leading-snug"><span className="grid size-9 shrink-0 place-items-center bg-(--t) font-extrabold text-card">{n + 1}</span><span><Texto linea>{e.i!}</Texto></span></li>)}</ol>
          <Button variant="outline" size="lg" className="h-13 justify-self-start px-5 text-lg font-bold" onClick={() => ir(0)}><RotateCcw /> Verlo otra vez</Button>
        </section>
      ) : (
        <>
          <Paso key={i} escena={escenas[i]} hecha={hechas.includes(i)} alLograr={() => setHechas((h) => (h.includes(i) ? h : [...h, i]))} />
          <div className="flex justify-between gap-3">
            <Button variant="outline" size="lg" className="h-14 px-3 text-lg font-bold sm:px-5" disabled={i === 0} onClick={() => ir(i - 1)}><ArrowLeft /> Atrás</Button>
            <Button size="lg" className="h-14 px-3 text-lg font-bold sm:px-7" disabled={!hechas.includes(i)} onClick={() => ir(i + 1)}>{i === escenas.length - 1 ? <>Terminar <Check /></> : <>Siguiente <ArrowRight /></>}</Button>
          </div>
        </>
      )}
    </div>
  )
}
