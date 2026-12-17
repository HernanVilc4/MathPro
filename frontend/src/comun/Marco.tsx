import { LogOut, Menu, Monitor, Moon, PanelLeftClose, PanelLeftOpen, Sun, type LucideIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Suspense, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { api } from '@/lib/api'
import { cliente } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Isotipo, Logo } from './Logo'
import { useConfirmar } from './bloques'
import { Cargando } from './estados'
import { useSesion, useUsuario } from './sesion'

/** `corto`: aparece también en la barra inferior del teléfono. */
export interface Enlace { a: string; texto: string; icono: LucideIcon; corto?: string; aviso?: number }

const TEMAS = [
  { valor: 'claro', tema: 'light', texto: 'Claro', icono: Sun },
  { valor: 'oscuro', tema: 'dark', texto: 'Oscuro', icono: Moon },
  { valor: 'sistema', tema: 'system', texto: 'Como el equipo', icono: Monitor },
] as const

function SelectorTema() {
  const { setTheme, resolvedTheme } = useTheme()
  const elegir = (t: (typeof TEMAS)[number]) => {
    setTheme(t.tema)
    cliente.setQueryData<{ usuario: Usuario }>(['/auth/yo'], (d) => d && { usuario: { ...d.usuario, tema: t.valor } })
    api.patch('/auth/preferencias', { tema: t.valor }).catch(() => {})
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Cambiar apariencia">{resolvedTheme === 'dark' ? <Moon /> : <Sun />}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {TEMAS.map((t) => <DropdownMenuItem key={t.valor} onSelect={() => elegir(t)}><t.icono />{t.texto}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Navegacion({ enlaces, plegada, alNavegar }: { enlaces: Enlace[]; plegada?: boolean; alNavegar?: () => void }) {
  return (
    <nav aria-label="Principal" className="grid gap-1">
      {enlaces.map((e) => {
        const enlace = (
          <NavLink
            key={e.a} to={e.a} end={e.a === '/'} onClick={alNavegar} aria-label={plegada ? e.texto : undefined}
            className={({ isActive }) => cn(
              'flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-5 [&_svg]:shrink-0',
              isActive ? 'bg-accent font-medium text-accent-foreground hover:bg-accent' : 'text-muted-foreground hover:text-foreground',
              plegada && 'justify-center px-0',
            )}
          >
            <e.icono aria-hidden />
            {!plegada && <span className="flex-1">{e.texto}</span>}
            {!plegada && Boolean(e.aviso) && <span className="rounded-full bg-aviso-suave px-2 text-xs font-medium text-aviso">{e.aviso}</span>}
          </NavLink>
        )
        return plegada
          ? <Tooltip key={e.a}><TooltipTrigger asChild>{enlace}</TooltipTrigger><TooltipContent side="right">{e.texto}</TooltipContent></Tooltip>
          : enlace
      })}
    </nav>
  )
}

export function Marco({ enlaces, cabecera, children }: { enlaces: Enlace[]; cabecera?: ReactNode; children: ReactNode }) {
  const usuario = useUsuario()
  const { salir } = useSesion()
  const { pathname } = useLocation()
  const [plegada, setPlegada] = useState(() => localStorage.getItem('menu-plegado') === '1')
  const [abierto, setAbierto] = useState(false)
  const { confirmar, dialogo } = useConfirmar()
  const plegar = () => {
    localStorage.setItem('menu-plegado', plegada ? '0' : '1')
    setPlegada(!plegada)
  }
  const pedirSalida = () => confirmar({ titulo: '¿Cerrar sesión?', texto: 'Tu avance ya está guardado.', aceptar: 'Cerrar sesión', alAceptar: () => void salir() })
  const enPie = cn('justify-start gap-3 px-3 text-muted-foreground', plegada && 'justify-center px-0')

  return (
    <div className="flex min-h-dvh">
      <a href="#contenido" className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Ir al contenido</a>
      <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col gap-5 overflow-y-auto border-r bg-sidebar p-3 transition-[width] lg:flex', plegada ? 'w-[4.5rem]' : 'w-64')}>
        <Link to="/" className="flex h-11 items-center rounded-lg px-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="MathPro, ir al inicio">
          {plegada ? <Isotipo className="size-9" /> : <Logo />}
        </Link>
        <Navegacion enlaces={enlaces} plegada={plegada} />
        <div className="mt-auto grid gap-1">
          <Button variant="ghost" onClick={pedirSalida} aria-label="Cerrar sesión" className={enPie}><LogOut className="size-5" />{!plegada && 'Cerrar sesión'}</Button>
          <Button variant="ghost" onClick={plegar} aria-expanded={!plegada} aria-label={plegada ? 'Desplegar menú' : 'Plegar menú'} className={enPie}>
            {plegada ? <PanelLeftOpen className="size-5" /> : <><PanelLeftClose className="size-5" />Plegar menú</>}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
          <Link to="/" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden" aria-label="MathPro, ir al inicio"><Isotipo className="size-9" /></Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{usuario.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">{usuario.seccion ?? usuario.institucion_nombre}</p>
          </div>
          {usuario.es_demo && <span className="hidden rounded-full bg-aviso-suave px-3 py-1 text-xs font-medium text-aviso sm:block">Datos ficticios de demostración</span>}
          {cabecera}
          <SelectorTema />
        </header>
        <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-28 outline-none sm:px-6 lg:pb-10">
          <Suspense key={pathname} fallback={<Cargando />}>{children}</Suspense>
        </main>
      </div>

      <nav aria-label="Accesos rápidos" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-sidebar pb-[env(safe-area-inset-bottom)] lg:hidden">
        {enlaces.filter((e) => e.corto).slice(0, 4).map((e) => (
          <NavLink key={e.a} to={e.a} end={e.a === '/'} className={({ isActive }) => cn('grid h-16 place-content-center justify-items-center gap-1 text-xs outline-none focus-visible:bg-muted', isActive ? 'font-medium text-primary' : 'text-muted-foreground')}>
            <e.icono className="size-5" aria-hidden />{e.corto}
          </NavLink>
        ))}
        <button type="button" onClick={() => setAbierto(true)} className="grid h-16 place-content-center justify-items-center gap-1 text-xs text-muted-foreground outline-none focus-visible:bg-muted">
          <Menu className="size-5" aria-hidden />Más
        </button>
      </nav>
      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetContent side="left" className="w-72 overflow-y-auto p-3" aria-describedby={undefined}>
          <SheetHeader className="p-1"><SheetTitle asChild><div><Logo /></div></SheetTitle></SheetHeader>
          <Navegacion enlaces={enlaces} alNavegar={() => setAbierto(false)} />
          <Button variant="ghost" className="justify-start gap-3 px-3 text-muted-foreground" onClick={() => { setAbierto(false); pedirSalida() }}><LogOut className="size-5" />Cerrar sesión</Button>
        </SheetContent>
      </Sheet>
      {dialogo}
    </div>
  )
}
