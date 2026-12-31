import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Isotipo } from './Logo'

/** `busca`: selector de lo que se señala. */
export interface PasoRecorrido { busca?: string; titulo: string; texto: string }

export const leer = (clave: string) => { try { return localStorage.getItem(clave) } catch { return null } }
export const guardar = (clave: string, valor: string) => { try { localStorage.setItem(clave, valor) } catch { /* sin almacenamiento, el recorrido vuelve a salir en el próximo ingreso */ } }

const visible = (busca?: string) => (busca ? [...document.querySelectorAll(busca)].find((e) => e.getClientRects().length > 0) : undefined)

/** Recorrido del primer ingreso. El primer paso saluda; los demás señalan un control de la pantalla, o van al centro si no está a la vista. */
export function Recorrido({ pasos, nombre, alTerminar }: { pasos: PasoRecorrido[]; nombre: string; alTerminar: () => void }) {
  const [paso, setPaso] = useState(0)
  const [zona, setZona] = useState<DOMRect | null>(null)
  const ventana = useRef<HTMLDialogElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const p = pasos[paso]
  const ultimo = paso === pasos.length - 1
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
          <span className="text-sm text-muted-foreground"><span className="sr-only">Paso </span>{paso + 1} de {pasos.length}</span>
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
