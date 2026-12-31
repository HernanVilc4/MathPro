import { NavLink } from 'react-router'

import { cn } from '@/lib/utils'

const VISTAS = [['/ruta', 'Mi ruta'], ['/competencias', 'Por competencia'], ['/progreso', 'Mi progreso']]

/** Las tres miradas al avance del estudiante, que comparten una sola entrada del menú. */
export function PestanasRuta() {
  return (
    <nav aria-label="Ver mi avance" className="mb-6 grid grid-cols-3 border-b-3 border-foreground sm:flex">
      {VISTAS.map(([a, texto]) => (
        <NavLink key={a} to={a} className={({ isActive }) => cn('flex min-h-12 items-center justify-center px-2 py-1 text-center leading-5 font-bold sm:px-5', isActive ? 'bg-foreground text-background' : 'underline underline-offset-4 hover:bg-muted')}>{texto}</NavLink>
      ))}
    </nav>
  )
}
