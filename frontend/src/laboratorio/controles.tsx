import { useId, type CSSProperties, type ReactNode } from 'react'

import { num } from '@/lib/formato'
import { cn } from '@/lib/utils'

export function Deslizador({ etiqueta, valor, min, max, paso = 1, unidad = '', mostrar, alCambiar }: {
  etiqueta: string
  valor: number
  min: number
  max: number
  paso?: number
  unidad?: string
  mostrar?: string
  alCambiar: (v: number) => void
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-base leading-5.5 font-bold">
        <span>{etiqueta}</span>
        <output htmlFor={id} className="shrink-0 font-heading text-[1.3rem] leading-7 font-black tabular-nums [font-stretch:125%]">{mostrar ?? `${num(valor, 2)}${unidad && ` ${unidad}`}`}</output>
      </label>
      <input
        id={id} type="range" min={min} max={max} step={paso} value={valor}
        onChange={(e) => alCambiar(Number(e.target.value))}
        className="block h-11 w-full cursor-pointer accent-ring"
      />
    </div>
  )
}

/** Una opción entre varias. `color`: el de su competencia. `corto`: texto para el teléfono. `sinTitulo`: el nombre queda solo para lectores de pantalla. */
export function Opciones<T extends string | number>({ etiqueta, valor, opciones, alCambiar, sinTitulo, className }: {
  etiqueta: string
  valor: T
  opciones: { valor: T; texto: ReactNode; corto?: string; color?: string }[]
  alCambiar: (v: T) => void
  sinTitulo?: boolean
  className?: string
}) {
  const nombre = useId()
  return (
    <fieldset className={cn('grid min-w-0', className)}>
      <legend className={cn('mb-2 text-base leading-5.5 font-bold', sinTitulo && 'sr-only')}>{etiqueta}</legend>
      <div className={cn('flex flex-wrap gap-2', opciones[0]?.corto && 'max-sm:grid max-sm:auto-cols-fr max-sm:grid-flow-col')}>
        {opciones.map((o) => (
          <label
            key={o.valor}
            style={{ '--tono': o.color ?? 'var(--foreground)' } as CSSProperties}
            className="flex min-h-(--control) cursor-pointer items-center justify-center border-2 border-(--tono) px-3 py-1 text-center leading-5 font-bold transition-colors select-none not-has-checked:hover:bg-muted has-checked:bg-(--tono) has-checked:text-background has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring"
          >
            <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => alCambiar(o.valor)} className="sr-only" />
            {o.corto ? <><span aria-hidden className="sm:hidden">{o.corto}</span><span className="max-sm:sr-only">{o.texto}</span></> : o.texto}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Lo que se lee en el dibujo, en grande, y la frase que lo explica. */
export const Titular = ({ frase, children }: { frase: ReactNode; children: ReactNode }) => (
  <div aria-live="polite">
    <p className="font-heading text-[1.6rem] leading-8 font-black tracking-tight wrap-anywhere tabular-nums [font-stretch:125%] @min-[54rem]:text-[2.4rem] @min-[54rem]:leading-11">{children}</p>
    <p className="mt-1 leading-6 font-semibold">{frase}</p>
  </div>
)

/** Datos calculados junto a los controles: una franja por dato. */
export const Lecturas = (p: { children: ReactNode }) => <div aria-live="polite" className="grid gap-0.75" {...p} />
export const Lectura = ({ etiqueta, children }: { etiqueta: ReactNode; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-3.5 bg-muted px-3.5 py-2.5 leading-5.5"><span>{etiqueta}</span><strong className="text-right tabular-nums">{children}</strong></div>
)

/** Frase que explica el resultado. */
export const Nota = (p: { children: ReactNode }) => <p className="text-[1.05rem] leading-6 font-semibold" {...p} />

/** Operación escrita paso a paso, junto a los controles. */
export const Cuenta = (p: { children: ReactNode }) => <div className="bg-muted px-4 py-3.5 text-[1.05rem] leading-6 font-semibold tabular-nums" {...p} />

/** Dibujo y resultado en la franja; controles y lecturas al lado. Son las dos primeras celdas de la cuadrícula de `Marco`, que pone las actividades debajo. */
export function Mesa({ dibujo, resultado, children }: { dibujo: ReactNode; resultado?: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="min-w-0 bg-portada px-(--lado) py-5 text-portada-texto [--border:color-mix(in_srgb,var(--portada-texto)_45%,transparent)] [--muted-foreground:var(--portada-texto)] [--rejilla:color-mix(in_srgb,var(--portada-texto)_28%,transparent)] @min-[54rem]:pt-6.5 @min-[54rem]:pb-8">
        <div className="mx-auto grid w-full max-w-4xl min-w-0 content-start gap-3.5 @min-[54rem]:sticky @min-[54rem]:top-6.5">
          <div className="grid min-w-0 place-items-center">{dibujo}</div>
          {resultado}
        </div>
      </div>
      <div className="grid min-w-0 content-start gap-4 px-(--lado) pt-5.5 pb-5.5 @min-[54rem]:py-7">{children}</div>
    </>
  )
}
