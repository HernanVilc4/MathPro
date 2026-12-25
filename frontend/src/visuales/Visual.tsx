import { memo, type ReactNode } from 'react'

import { Texto } from '@/comun/Texto'
import type { DatosVisual } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Barras, Lineas, Plano, Recta } from './cartesianos'
import { Cubos, Geometria, Solido, Vista } from './geometricos'
import { Balanza, Baldosas, Fraccion, Ruleta, Tabla, Urna } from './objetos'

function dibujar(v: DatosVisual): ReactNode {
  switch (v.tipo) {
    case 'fraccion': return <Fraccion {...v} />
    case 'tabla': return <Tabla {...v} />
    case 'lineas': return <Lineas {...v} />
    case 'barras': return <Barras {...v} />
    case 'recta': return <Recta {...v} />
    case 'plano': return <Plano {...v} />
    case 'geometria': return <Geometria {...v} />
    case 'solido': return <Solido {...v} />
    case 'cubos': return <Cubos {...v} />
    case 'vista': return <Vista {...v} />
    case 'balanza': return <Balanza {...v} />
    case 'baldosas': return <Baldosas {...v} />
    case 'urna': return <Urna {...v} />
    case 'ruleta': return <Ruleta {...v} />
  }
}

/** Dibuja la representación de una pregunta, alternativa o lección. La tabla es texto real: no se oculta a los lectores de pantalla. */
export const Visual = memo(function Visual({ datos, className, titulo }: { datos: DatosVisual; className?: string; titulo?: string }) {
  const esTabla = datos.tipo === 'tabla'
  return (
    <figure className={cn('grid justify-items-center gap-2', className)}>
      <div
        className={cn('w-full', esTabla ? 'overflow-x-auto' : 'max-w-sm')}
        {...(esTabla ? { role: 'group', tabIndex: 0, 'aria-label': datos.titulo || titulo || 'Tabla de valores' } : { role: 'img', 'aria-label': datos.alt ?? titulo ?? 'Representación gráfica del enunciado' })}
      >
        {dibujar(datos)}
      </div>
      {titulo && <figcaption className="text-center text-sm text-muted-foreground"><Texto linea>{titulo}</Texto></figcaption>}
    </figure>
  )
})
