import { useId } from 'react'

import { Input } from '@/components/ui/input'
import type { PreguntaPublica } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { Texto } from './Texto'

const LETRAS = 'ABCDEFGH'
/** Las fracciones dentro de una línea salen diminutas: aquí se leen a tamaño completo. */
const conFracciones = (t: string) => t.replaceAll('\\frac', '\\dfrac')

export interface Valor { alternativa: number | null; valor: string }

/** Va sobre la portada: el dibujo lleva su propio fondo para que se lea en claro y en oscuro. */
export function Enunciado({ pregunta }: { pregunta: PreguntaPublica }) {
  return (
    <div className="grid gap-6">
      <Texto className={cn('leading-[1.45] font-semibold', pregunta.enunciado.length > 160 ? 'text-xl lg:text-2xl' : 'text-2xl lg:text-[2rem]')}>{conFracciones(pregunta.enunciado)}</Texto>
      {pregunta.visual && <Visual datos={pregunta.visual} className="bg-background p-4 text-foreground" />}
    </div>
  )
}

/** Alternativas o respuesta numérica. Lo usan las evaluaciones y las prácticas. */
export function Respuesta({ pregunta, valor, alCambiar, bloqueada, descartadas = [], correcta }: {
  pregunta: PreguntaPublica
  valor: Valor
  alCambiar: (v: Valor) => void
  bloqueada?: boolean
  descartadas?: (number | null)[]
  correcta?: boolean
}) {
  const id = useId()
  if (!pregunta.alternativas.length) {
    return (
      <div data-respuesta className="grid gap-2">
        <label htmlFor={id} className="text-[1.05rem] font-bold">Tu respuesta{pregunta.unidad && <span className="sr-only"> (en {pregunta.unidad})</span>}</label>
        <div className="flex">
          <Input
            id={id} className="h-16 w-0 min-w-0 flex-1 px-4.5 text-[1.75rem] font-extrabold tabular-nums [font-stretch:125%]" inputMode="text" autoComplete="off" maxLength={40} disabled={bloqueada}
            value={valor.valor} onChange={(e) => alCambiar({ alternativa: null, valor: e.target.value })} aria-describedby={`${id}-ayuda`} aria-invalid={correcta === false}
          />
          {pregunta.unidad && (
            <span aria-hidden className={cn('grid min-w-16 shrink-0 place-items-center border-2 border-l-0 border-input bg-muted px-3 font-extrabold', pregunta.unidad.length < 3 ? 'text-2xl [font-stretch:125%]' : 'text-base', bloqueada && 'border-dashed text-muted-foreground', correcta === false && 'border-3 border-l-0 border-aviso')}>{pregunta.unidad}</span>
          )}
        </div>
        <p id={`${id}-ayuda`} className="text-[0.95rem] text-muted-foreground">Escribe un número. También puedes usar fracciones: 3/4 o 1&nbsp;1/2.</p>
      </div>
    )
  }
  const conImagen = pregunta.alternativas.some((a) => a.visual)
  return (
    <fieldset data-respuesta disabled={bloqueada}>
      <legend className="mb-3 text-[1.05rem] font-bold">Elige una alternativa</legend>
      <div className={cn('grid gap-3', conImagen && 'sm:grid-cols-2')}>
        {pregunta.alternativas.map((a, i) => {
          const elegida = valor.alternativa === a.id
          const descartada = descartadas.includes(a.id) && !elegida
          return (
            <label
              key={a.id}
              className={cn(
                'flex min-h-17 items-center gap-4 border-2 border-input bg-card px-4 py-2 text-[1.1rem] transition-colors',
                bloqueada ? 'cursor-default' : 'cursor-pointer hover:border-foreground',
                elegida && 'border-3 border-foreground bg-muted',
                elegida && correcta === true && 'border-exito bg-exito-suave',
                elegida && correcta === false && 'border-aviso bg-aviso-suave',
                descartada && 'border-dashed bg-transparent text-muted-foreground',
              )}
            >
              <input
                type="radio" name={id} className="size-6 shrink-0 accent-ring" checked={elegida} onChange={() => alCambiar({ alternativa: a.id, valor: '' })}
                aria-label={a.visual?.alt ? `${LETRAS[i]}. ${a.texto || a.visual.alt}` : undefined}
              />
              <strong>{LETRAS[i]}</strong>
              <span className="min-w-0 flex-1">
                {a.texto && <Texto linea>{conFracciones(a.texto)}</Texto>}
                {a.visual && <Visual datos={a.visual} />}
              </span>
              {descartada && <span className="text-sm">ya la probaste</span>}
              {elegida && correcta !== undefined && <span className={cn('text-sm font-bold', correcta ? 'text-exito' : 'text-aviso')}>{correcta ? 'correcta' : 'por revisar'}</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export const respondida = (v: Valor) => v.alternativa !== null || v.valor.trim() !== ''
