import { Star } from 'lucide-react'

import { cn } from '@/lib/utils'

export function Estrellas({ n, className }: { n: number; className?: string }) {
  return (
    <span role="img" aria-label={`${n} de 3 estrellas`} className={cn('inline-flex gap-0.5 [&_svg]:size-3.5', className)}>
      {[1, 2, 3].map((i) => <Star key={i} aria-hidden strokeWidth={2.2} className={cn(i <= n && 'fill-current')} />)}
    </span>
  )
}
