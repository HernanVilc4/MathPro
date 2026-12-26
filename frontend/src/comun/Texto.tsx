import katex from 'katex'
import { Fragment, memo } from 'react'

import { cn } from '@/lib/utils'

const TROZOS = /(\$[^$]+\$|\*\*[^*]+\*\*)/g

function EnLinea({ texto }: { texto: string }) {
  return texto.split(TROZOS).map((t, i) => {
    if (t.startsWith('$') && t.endsWith('$') && t.length > 2) {
      // KaTeX escapa su entrada; `trust` queda desactivado, así que no admite HTML ni enlaces.
      const html = katex.renderToString(t.slice(1, -1), { throwOnError: false, output: 'htmlAndMathml' })
      return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
    }
    if (t.startsWith('**')) return <strong key={i}><EnLinea texto={t.slice(2, -2)} /></strong>
    // Espacio fijo para que «40 %», «S/ 12.50», «1 250», «3 × 4» y «= 12» no se partan entre líneas.
    return <Fragment key={i}>{t.replace(/(\d|S\/|=) (?=%|\d)/g, '$1\u00a0').replace(/(\d) ([×÷]) (?=\d)/g, '$1\u00a0$2\u00a0')}</Fragment>
  })
}

/** Texto de los contenidos: párrafos, listas con «- », **negrita** y fórmulas entre $. */
export const Texto = memo(function Texto({ children, className, linea }: { children: string; className?: string; linea?: boolean }) {
  if (linea) return <span className={className}><EnLinea texto={children} /></span>
  return (
    <div className={cn('grid gap-3 leading-relaxed', className)}>
      {children.trim().split(/\n\s*\n/).map((bloque, i) => {
        const partes: { lista: boolean; lineas: string[] }[] = []
        for (const l of bloque.split('\n')) {
          const lista = l.startsWith('- ')
          const ultima = partes.at(-1)
          if (ultima?.lista === lista) ultima.lineas.push(lista ? l.slice(2) : l)
          else partes.push({ lista, lineas: [lista ? l.slice(2) : l] })
        }
        return (
          <Fragment key={i}>
            {partes.map((p, j) => p.lista
              ? <ul key={j} className="grid list-disc gap-1.5 pl-5 marker:text-primary">{p.lineas.map((l, k) => <li key={k}><EnLinea texto={l} /></li>)}</ul>
              : <p key={j}>{p.lineas.map((l, k) => <Fragment key={k}>{k > 0 && <br />}<EnLinea texto={l} /></Fragment>)}</p>)}
          </Fragment>
        )
      })}
    </div>
  )
})
