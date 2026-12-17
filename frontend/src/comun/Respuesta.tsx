import { useId } from 'react'

import { Input } from '@/components/ui/input'
import type { PreguntaPublica } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { Texto } from './Texto'

const LETRAS = 'ABCDEFGH'

export interface Valor { alternativa: number | null; valor: string }

export function Enunciado({ pregunta }: { pregunta: PreguntaPublica }) {
  return (
    <div className="grid gap-5">
      <Texto className="text-lg">{pregunta.enunciado}</Texto>
      {pregunta.visual && <Visual datos={pregunta.visual} />}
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
      <div className="grid max-w-sm gap-2">
        <label htmlFor={id} className="text-sm font-medium">Tu respuesta{pregunta.unidad && ` (en ${pregunta.unidad})`}</label>
        <div className="flex items-center gap-2">
          <Input
            id={id} className="h-12 text-lg tabular-nums" inputMode="text" autoComplete="off" maxLength={40} disabled={bloqueada}
            value={valor.valor} onChange={(e) => alCambiar({ alternativa: null, valor: e.target.value })} aria-describedby={`${id}-ayuda`}
          />
          {pregunta.unidad && <span className="text-muted-foreground">{pregunta.unidad}</span>}
        </div>
        <p id={`${id}-ayuda`} className="text-sm text-muted-foreground">Escribe un número. También puedes usar fracciones: 3/4 o 1 1/2.</p>
      </div>
    )
  }
  const conImagen = pregunta.alternativas.some((a) => a.visual)
  return (
    <fieldset disabled={bloqueada}>
      <legend className="mb-3 text-sm font-medium">Elige una alternativa</legend>
      <div className={cn('grid gap-2.5', conImagen && 'sm:grid-cols-2')}>
        {pregunta.alternativas.map((a, i) => {
          const elegida = valor.alternativa === a.id
          const descartada = descartadas.includes(a.id) && !elegida
          return (
            <label
              key={a.id}
              className={cn(
                'flex items-center gap-3 rounded-lg border-2 bg-card p-3 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
                bloqueada ? 'cursor-default' : 'cursor-pointer hover:border-ring',
                elegida && 'border-primary bg-accent',
                elegida && correcta === true && 'border-exito bg-exito-suave',
                elegida && correcta === false && 'border-destructive bg-peligro-suave',
                descartada && 'opacity-50',
              )}
            >
              <input
                type="radio" name={id} className="sr-only" checked={elegida} onChange={() => alCambiar({ alternativa: a.id, valor: '' })}
                aria-label={a.visual?.alt ? `${LETRAS[i]}. ${a.texto || a.visual.alt}` : undefined}
              />
              <span className={cn('grid size-8 shrink-0 place-items-center rounded-full border font-heading text-sm font-medium', elegida && 'border-transparent bg-primary text-primary-foreground')}>{LETRAS[i]}</span>
              <span className="min-w-0 flex-1">
                {a.texto && <Texto linea>{a.texto}</Texto>}
                {a.visual && <Visual datos={a.visual} />}
              </span>
              {descartada && <span className="text-xs">ya la probaste</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export const respondida = (v: Valor) => v.alternativa !== null || v.valor.trim() !== ''
