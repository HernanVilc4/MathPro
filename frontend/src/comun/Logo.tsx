import { cn } from '@/lib/utils'

export function Isotipo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-10 shrink-0', className)} aria-hidden>
      <rect width="40" height="40" rx="11" fill="#4338ca" />
      <path d="M8 30 15 12l6 11 6-13 5 20" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="27" cy="10" r="3.6" fill="#2dd4bf" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 font-heading text-xl font-semibold tracking-tight', className)}>
      <Isotipo />
      MathPro
    </span>
  )
}

/** Franja de figuras en la tradición de los tejidos andinos: marca la identidad sin competir con el contenido. */
export function Franja({ className }: { className?: string }) {
  return (
    <svg className={cn('h-2.5 w-full', className)} aria-hidden>
      <defs>
        <pattern id="franja" width="80" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 10 10 0l10 10z" fill="var(--c1)" />
          <path d="M20 10V5h5V0h10v5h5v5z" fill="var(--c2)" />
          <path d="M50 0l10 5-10 5-10-5z" fill="var(--c3)" />
          <path d="M60 10a10 10 0 0 1 20 0z" fill="var(--c4)" />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill="url(#franja)" />
    </svg>
  )
}
