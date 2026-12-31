import { ArrowRight, CircleHelp, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Isotipo } from '@/comun/Logo'
import { useUsuario } from '@/comun/sesion'
import { buscarTareas, notaDe, paginaDe } from './notas'

const leer = (clave: string) => { try { return localStorage.getItem(clave) } catch { return null } }
const guardar = (clave: string, valor: string) => { try { localStorage.setItem(clave, valor) } catch { /* sin almacenamiento, el recorrido vuelve a salir en el próximo ingreso */ } }

/** Nota del control bajo el cursor o con el foco del teclado. */
function Notas() {
  const [nota, setNota] = useState<{ el: Element; texto: string } | null>(null)
  const caja = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let reloj = 0
    let actual: Element | null = null
    const ocultar = () => { clearTimeout(reloj); actual = null; setNota(null) }
    const apuntar = (origen: EventTarget | null, espera: number) => {
      if (!(origen instanceof Element) || caja.current?.contains(origen)) return clearTimeout(reloj)
      // El menú plegado ya muestra su propio rótulo al pasar el cursor.
      const n = origen.closest('[data-slot=tooltip-trigger], [data-sin-notas]') ? null : notaDe(origen)
      if (n && n.el === actual) return clearTimeout(reloj)
      clearTimeout(reloj)
      // La espera al salir deja llevar el cursor hasta la nota para leerla.
      reloj = window.setTimeout(() => { actual = n?.el ?? null; setNota(n) }, n ? espera : 150)
    }
    const cursor = (e: PointerEvent) => { if (e.pointerType === 'mouse') apuntar(e.target, 450) }
    const foco = (e: FocusEvent) => { if (e.target instanceof Element && e.target.matches(':focus-visible')) apuntar(e.target, 450) }
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') ocultar() }
    const eventos: [string, EventListener][] = [['pointerover', cursor as EventListener], ['focusin', foco as EventListener], ['keydown', tecla as EventListener], ['pointerdown', ocultar], ['focusout', ocultar], ['scroll', ocultar]]
    eventos.forEach(([n, f]) => document.addEventListener(n, f, true))
    return () => { clearTimeout(reloj); eventos.forEach(([n, f]) => document.removeEventListener(n, f, true)) }
  }, [])
  useLayoutEffect(() => {
    if (!nota || !caja.current) return
    const r = nota.el.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h, style } = caja.current
    const alLado = nota.el.closest('nav') !== null && r.right + w + 16 < innerWidth // debajo taparía la opción siguiente
    style.left = `${alLado ? r.right + 8 : Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`
    style.top = `${alLado ? Math.min(r.top, innerHeight - h - 8) : r.bottom + h + 14 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)}px`
    if (nota.el.hasAttribute('aria-describedby')) return
    nota.el.setAttribute('aria-describedby', 'nota-guia')
    return () => nota.el.removeAttribute('aria-describedby')
  }, [nota])
  return nota && createPortal(
    <div ref={caja} id="nota-guia" role="tooltip" className="fixed z-60 max-w-72 border-2 border-maiz bg-[#10262b] px-3 py-2 text-[0.95rem] leading-5.5 text-white">{nota.texto}</div>,
    document.body,
  )
}

const PASOS = [
  { titulo: 'Te doy la bienvenida', texto: 'Soy la guía de MathPro. En menos de un minuto te muestro dónde está cada cosa.' },
  { busca: 'section[aria-label="Indicadores del grupo"]', titulo: 'Empieza por aquí', texto: 'El Panel resume tu salón. Primero mira quiénes necesitan apoyo y qué alertas están pendientes.' },
  { busca: 'nav a[href="/estudiantes"]', titulo: 'Tus estudiantes', texto: 'Abre un nombre y verás qué domina, en qué se equivoca y cómo resolvió cada ejercicio.' },
  { busca: 'nav a[href="/alertas"]', titulo: 'Alertas', texto: 'MathPro te avisa si alguien deja de ingresar, no practica o se atasca, y te sugiere qué hacer.' },
  { busca: 'nav a[href="/actividades"]', titulo: 'Deja tareas', texto: 'Asigna lecciones o prácticas a tu sección o a un grupo. Verás solo quién las terminó.' },
  { busca: 'nav a[href="/evaluaciones"]', titulo: 'Exámenes', texto: 'Crea evaluaciones, prográmalas y revisa las notas. En el celular están en «Más».' },
  { busca: 'nav a[href="/preguntas"]', titulo: 'Banco de preguntas', texto: 'Busca preguntas o genera nuevas en segundos. Revísalas y apruébalas antes de usarlas.' },
  { busca: '[data-guia]', titulo: 'Aquí me encuentras', texto: 'Toca «Guía» cuando tengas una duda. En la computadora, deja el cursor sobre un botón o un título y te digo qué hace.' },
]

const visible = (busca?: string) => (busca ? [...document.querySelectorAll(busca)].find((e) => e.getClientRects().length > 0) : undefined)

function Recorrido({ nombre, alTerminar }: { nombre: string; alTerminar: () => void }) {
  const [paso, setPaso] = useState(0)
  const [zona, setZona] = useState<DOMRect | null>(null)
  const ventana = useRef<HTMLDialogElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const p = PASOS[paso]
  const ultimo = paso === PASOS.length - 1
  useEffect(() => { const v = ventana.current; v?.showModal(); return () => v?.close() }, [])
  useEffect(() => {
    const medir = () => setZona(visible(p.busca)?.getBoundingClientRect() ?? null)
    visible(p.busca)?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    medir()
    titulo.current?.focus()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [p.busca])
  const [ancho, alto] = [Math.min(384, innerWidth - 24), 270]
  const lugar = !zona ? undefined
    : zona.right + ancho + 28 < innerWidth ? { left: zona.right + 16, top: Math.max(12, Math.min(zona.top, innerHeight - alto - 12)) }
      : { left: Math.max(12, Math.min(zona.left, innerWidth - ancho - 12)), ...(zona.bottom + alto + 16 < innerHeight ? { top: zona.bottom + 16 } : { bottom: Math.min(innerHeight - alto - 12, Math.max(12, innerHeight - zona.top + 16)) }) }
  return (
    <dialog ref={ventana} data-sin-notas aria-labelledby="titulo-recorrido" aria-describedby="texto-recorrido" onCancel={(e) => { e.preventDefault(); alTerminar() }} className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent backdrop:bg-transparent">
      {zona
        ? <div aria-hidden className="fixed border-3 border-maiz shadow-[0_0_0_200vmax_rgb(6_20_23/0.72)] motion-safe:transition-all" style={{ left: zona.left - 5, top: zona.top - 5, width: zona.width + 10, height: zona.height + 10 }} />
        : <div aria-hidden className="fixed inset-0 bg-[#061417]/72" />}
      <div className="fixed grid gap-3 border-3 border-foreground bg-background p-5 text-foreground" style={{ width: ancho, ...(lugar ?? { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }) }}>
        <div className="flex items-center gap-3">
          <Isotipo className="size-9" />
          <h2 id="titulo-recorrido" ref={titulo} tabIndex={-1} className="flex-1 text-xl leading-6 font-extrabold outline-none">{paso ? p.titulo : `Hola, ${nombre}`}</h2>
          <span className="text-sm text-muted-foreground"><span className="sr-only">Paso </span>{paso + 1} de {PASOS.length}</span>
        </div>
        <p id="texto-recorrido" aria-live="polite" className="text-[1.05rem] leading-6.5">{paso ? p.texto : `${p.titulo}. ${p.texto}`}</p>
        <div className="flex items-center gap-2">
          {!ultimo && <Button variant="link" className="mr-auto px-0" onClick={alTerminar}>Saltar</Button>}
          {paso > 0 && <Button variant="outline" className={ultimo ? 'mr-auto' : undefined} onClick={() => setPaso(paso - 1)}>Atrás</Button>}
          <Button onClick={() => (ultimo ? alTerminar() : setPaso(paso + 1))}>{ultimo ? 'Listo' : paso ? 'Siguiente' : 'Empezar'}{!ultimo && <ArrowRight />}</Button>
        </div>
      </div>
    </dialog>
  )
}

/** Acompañante del docente: recorrido del primer ingreso, notas al pasar el cursor y buscador de tareas. No usa IA. */
export function Guia() {
  const { id, nombres } = useUsuario()
  const { pathname } = useLocation()
  const navegar = useNavigate()
  const [abierta, setAbierta] = useState(false)
  const [recorrido, setRecorrido] = useState(() => pathname === '/' && leer(`guia-${id}`) === null)
  const [notas, setNotas] = useState(() => leer(`notas-${id}`) !== '0')
  const [texto, setTexto] = useState('')
  const terminar = useCallback(() => { guardar(`guia-${id}`, '1'); setRecorrido(false) }, [id])
  const pagina = paginaDe(pathname)
  const tareas = buscarTareas(texto)
  return (
    <>
      <div aria-hidden className="h-14" />
      <Button data-guia className="fixed right-4 bottom-[calc(5rem+1rem+env(safe-area-inset-bottom))] z-20 border-2 border-[#10262b] bg-maiz text-[#10262b] lg:right-6 lg:bottom-5" onClick={() => setAbierta(true)}><CircleHelp /> Guía</Button>
      {notas && !recorrido && <Notas />}
      {recorrido && <Recorrido nombre={nombres} alTerminar={terminar} />}
      <Sheet open={abierta} onOpenChange={setAbierta}>
        <SheetContent side="right" showCloseButton={false} aria-describedby={undefined} data-sin-notas className="w-full! gap-0 overflow-y-auto border-l-3 bg-background p-5 text-base sm:max-w-md!">
          <div className="flex items-center gap-3">
            <Isotipo className="size-9" />
            <SheetTitle className="flex-1 text-xl font-extrabold">¿En qué te ayudo?</SheetTitle>
            <Button variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setAbierta(false)}><X className="size-6" /></Button>
          </div>
          <section className="mt-4 bg-accent p-4 text-accent-foreground">
            <h3 className="font-extrabold">Estás en: {pagina.titulo}</h3>
            <p className="mt-1">{pagina.texto}</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5">{pagina.pasos.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
          <Label htmlFor="guia-buscar" className="mt-5 mb-1.5 text-base font-bold">¿Qué quieres hacer?</Label>
          <Input id="guia-buscar" className="shrink-0" type="search" placeholder="Por ejemplo: crear un examen" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <p role="status" className="sr-only">{texto && `${tareas.length} resultados`}</p>
          {tareas.length
            ? (
              <ul className="mt-2">
                {tareas.map((t) => <li key={t.titulo} className="border-b py-3"><Link to={t.a} onClick={() => setAbierta(false)} className="font-bold underline underline-offset-3">{t.titulo}</Link><p className="mt-0.5 text-[0.95rem] text-muted-foreground">{t.como}</p></li>)}
              </ul>
            )
            : <p className="mt-3">No encontré eso. Prueba con otra palabra, como «notas», «tarea» o «clave».</p>}
          <div className="mt-5 flex items-center justify-between gap-4 pointer-coarse:hidden">
            <Label htmlFor="guia-notas" className="text-base">Mostrar notas al pasar el cursor</Label>
            <Switch id="guia-notas" checked={notas} onCheckedChange={(v) => { setNotas(v); guardar(`notas-${id}`, v ? '1' : '0') }} />
          </div>
          <Button variant="outline" className="mt-4" onClick={() => { setAbierta(false); navegar('/'); setRecorrido(true) }}>Ver el recorrido otra vez</Button>
        </SheetContent>
      </Sheet>
    </>
  )
}
