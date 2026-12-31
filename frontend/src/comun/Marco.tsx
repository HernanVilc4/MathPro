import { ArrowRight, LogOut, Menu, Monitor, Moon, PanelLeftClose, PanelLeftOpen, Sun, type LucideIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Suspense, useState, type ComponentProps, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { api } from '@/lib/api'
import { cliente } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Isotipo, Logo } from './Logo'
import { Instalar } from './Instalar'
import { useConfirmar } from './bloques'
import { Cargando } from './estados'
import { useSesion, useUsuario } from './sesion'

/** `corto`: aparece en la barra inferior del teléfono; los demás van en «Más». `incluye`: otras direcciones de la misma sección. */
export interface Enlace { a: string; texto: string; icono: LucideIcon; corto?: string; aviso?: number; incluye?: string[] }

export const TEMAS = [
  { valor: 'claro', texto: 'Claro', icono: Sun },
  { valor: 'oscuro', texto: 'Oscuro', icono: Moon },
  { valor: 'sistema', texto: 'Como el equipo', icono: Monitor },
] as const

/** El proveedor de la sesión aplica el tema en cuanto cambia el usuario guardado. */
export function elegirTema(tema: Usuario['tema']) {
  cliente.setQueryData<{ usuario: Usuario }>(['/auth/yo'], (d) => d && { usuario: { ...d.usuario, tema } })
  api.patch('/auth/preferencias', { tema }).catch(() => {})
}

/** `texto`: botón ancho con el nombre escrito; si no, solo el icono. */
function SelectorTema({ texto, className, ...resto }: { texto?: boolean } & ComponentProps<typeof Button>) {
  const { resolvedTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={texto ? 'default' : 'icon'} aria-label="Cambiar apariencia" className={className} {...resto}>{resolvedTheme === 'dark' ? <Sun /> : <Moon />}{texto && 'Cambiar apariencia'}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {TEMAS.map((t) => <DropdownMenuItem key={t.valor} onSelect={() => elegirTema(t.valor)} className="min-h-11 text-base"><t.icono />{t.texto}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const Aviso = ({ n, className }: { n?: number; className?: string }) => (n ? <span className={cn('bg-maiz px-1.5 text-[0.8rem] leading-5 font-bold text-[#10262b]', className)}>{n}</span> : null)

const dentro = (e: Enlace, ruta: string) => Boolean(e.incluye?.some((a) => ruta.startsWith(a)))

function Navegacion({ enlaces, plegada }: { enlaces: Enlace[]; plegada: boolean }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Principal" className="-mx-3 grid min-h-0 gap-0.5 overflow-y-auto px-3">
      {enlaces.map((e) => {
        const enlace = (
          <NavLink
            key={e.a} to={e.a} end={e.a === '/'} aria-label={plegada ? `${e.texto}${e.aviso ? `: ${e.aviso}` : ''}` : undefined}
            className={({ isActive }) => cn(
              'flex min-h-11 items-center gap-3 px-3 text-base leading-tight focus-visible:-outline-offset-3 [&_svg]:size-5.5 [&_svg]:shrink-0',
              isActive || dentro(e, pathname) ? 'bg-maiz font-bold text-[#10262b] focus-visible:outline-[#10262b]' : 'font-medium text-white hover:bg-white/10',
              plegada && 'relative justify-center px-0',
            )}
          >
            <e.icono aria-hidden />
            {!plegada && <span className="flex-1">{e.texto}</span>}
            <Aviso n={e.aviso} className={cn(plegada && 'absolute top-0 right-0 px-1 text-[0.7rem] leading-4')} />
          </NavLink>
        )
        return plegada
          ? <Tooltip key={e.a}><TooltipTrigger asChild>{enlace}</TooltipTrigger><TooltipContent side="right">{e.texto}</TooltipContent></Tooltip>
          : enlace
      })}
    </nav>
  )
}

const PESTANA = 'relative grid place-content-center justify-items-center gap-1 text-[0.8rem] leading-4 max-[400px]:text-xs focus-visible:-outline-offset-3 [&_svg]:size-6'
const tono = (activa: boolean) => (activa ? 'bg-maiz font-extrabold text-[#10262b]' : 'font-medium text-muted-foreground')

const AvisoPestana = ({ n }: { n?: number }) => (n ? <><Aviso n={n} className="absolute top-1.5 left-1/2 ml-2 px-1 text-xs leading-4 ring-2 ring-background" /><span className="sr-only"> por atender</span></> : null)

/** Barra inferior del teléfono. `enMas`: la pestaña «Más» está abierta o la página actual vive dentro de ella. `avisosMas`: lo que espera dentro de «Más». */
function Pestanas({ enlaces, enMas, avisosMas, alMas, alNavegar, ...resto }: { enlaces: Enlace[]; enMas: boolean; avisosMas: number; alMas: () => void; alNavegar?: () => void } & ComponentProps<'nav'>) {
  const { pathname } = useLocation()
  return (
    <nav {...resto}>
      {enlaces.map((e) => (
        <NavLink key={e.a} to={e.a} end={e.a === '/'} onClick={alNavegar} className={({ isActive }) => cn(PESTANA, tono((isActive || dentro(e, pathname)) && !enMas))}>
          <e.icono aria-hidden />{e.corto}<AvisoPestana n={e.aviso} />
        </NavLink>
      ))}
      <button type="button" onClick={alMas} className={cn(PESTANA, tono(enMas))}><Menu aria-hidden />Más<AvisoPestana n={avisosMas} /></button>
    </nav>
  )
}

/** Marco común. `saludo`: muestra la cabecera del Inicio con `cabecera` a la derecha. `tiempo` va al pie del menú. `solo`: sin menú, para concentrarse en resolver; la página pone su propia salida. */
export function Marco({ enlaces, cabecera, tiempo, saludo, solo, children }: { enlaces: Enlace[]; cabecera?: ReactNode; tiempo?: ReactNode; saludo?: boolean; solo?: boolean; children: ReactNode }) {
  const usuario = useUsuario()
  const { salir } = useSesion()
  const { pathname } = useLocation()
  const [plegada, setPlegada] = useState(() => localStorage.getItem('menu-plegado') === '1')
  const [abierto, setAbierto] = useState(false)
  const { confirmar, dialogo } = useConfirmar()
  const estudiante = usuario.rol === 'estudiante'
  const cortos = enlaces.filter((e) => e.corto)
  const otros = enlaces.filter((e) => !e.corto)
  const avisosMas = otros.reduce((t, e) => t + (e.aviso ?? 0), 0)
  const enOtros = otros.some((e) => pathname.startsWith(e.a))
  const donde = usuario.seccion ?? usuario.institucion_nombre
  const plegar = () => {
    localStorage.setItem('menu-plegado', plegada ? '0' : '1')
    setPlegada(!plegada)
  }
  const pedirSalida = () => confirmar({ titulo: '¿Cerrar sesión?', texto: estudiante ? 'Tu avance ya está guardado.' : undefined, aceptar: 'Cerrar sesión', alAceptar: () => void salir() })
  const enPie = 'text-white hover:bg-white/10 hover:text-white aria-expanded:bg-transparent aria-expanded:text-white dark:hover:bg-white/10'
  const barra = 'grid h-20 shrink-0 grid-cols-5 border-t-3 border-foreground bg-background'

  return (
    <div data-rol={estudiante ? 'estudiante' : 'personal'} className={cn('flex min-h-dvh', estudiante && '[--control:3rem]')}>
      <a href="#contenido" className="sr-only z-50 bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed! focus:top-3 focus:left-3 focus:flex focus:min-h-11 focus:items-center focus:px-4! focus:outline-maiz">Ir al contenido</a>
      <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col gap-5.5 bg-sidebar px-3 py-5 text-white [--ring:#4fc3d4]', !solo && 'lg:flex', plegada ? 'w-[4.5rem]' : 'w-62')}>
        <Link to="/" className={cn('flex min-h-11 shrink-0 items-center', !plegada && 'px-2')} aria-label="MathPro, ir al inicio">
          {plegada ? <Isotipo className="mx-auto" /> : <Logo />}
        </Link>
        <Navegacion enlaces={enlaces} plegada={plegada} />
        <div className="mt-auto grid shrink-0 gap-2">
          {!plegada && (
            <div className="grid gap-0.5 px-3 text-sm text-[#d5e8e9]">
              {!saludo && tiempo}
              {estudiante ? 'Tu avance se guarda solo.' : <><span>{usuario.nombre}</span><span>{donde}</span></>}
              {usuario.es_demo && <span>Datos ficticios de demostración</span>}
            </div>
          )}
          <div className={cn('flex items-center', plegada && 'flex-col')}>
            <Button variant="ghost" size={plegada ? 'icon' : 'sm'} onClick={pedirSalida} aria-label="Cerrar sesión" className={cn(enPie, !plegada && 'mr-auto')}><LogOut />{!plegada && 'Cerrar sesión'}</Button>
            <SelectorTema className={enPie} />
            <Button variant="ghost" size="icon" onClick={plegar} aria-expanded={!plegada} aria-label={plegada ? 'Desplegar menú' : 'Plegar menú'} className={enPie}>{plegada ? <PanelLeftOpen /> : <PanelLeftClose />}</Button>
          </div>
        </div>
      </aside>

      <div className="@container flex min-w-0 flex-1 flex-col *:[--margen:1.25rem] lg:*:[--margen:max(2rem,calc((100cqw_-_88rem)/2))]">
        {saludo && (
          <header className="flex min-h-18 items-center gap-4 px-(--margen) py-4 max-lg:bg-petroleo max-lg:pt-7 max-lg:text-white lg:py-2">
            <p className="min-w-0 flex-1 lg:flex lg:flex-wrap lg:items-baseline lg:gap-x-3.5">
              <span className="block font-heading text-xl font-extrabold [font-stretch:125%]">Hola, {usuario.nombres}</span>
              <span className="block text-[0.95rem] lg:text-base lg:text-muted-foreground">{donde}</span>
            </p>
            <div className="hidden items-center gap-3 lg:flex">{cabecera}<SelectorTema /></div>
            <Isotipo className="lg:hidden" />
          </header>
        )}
        {/* --margen centra el contenido en pantallas muy anchas; las franjas con «sangre» llegan igual hasta el borde. */}
        <main
          id="contenido" tabIndex={-1}
          className={cn(
            'w-full flex-1 px-(--margen) outline-none lg:pb-10', solo ? 'pb-8' : 'pb-28',
            saludo ? '[--arriba:0px]' : 'pt-(--arriba) [--arriba:1.75rem]',
          )}
        >
          <Suspense key={pathname} fallback={<Cargando />}>{children}</Suspense>
        </main>
      </div>

      <Pestanas aria-label="Accesos rápidos" enlaces={cortos} avisosMas={avisosMas} enMas={enOtros} alMas={() => setAbierto(true)} className={cn(solo ? 'hidden' : barra, 'fixed inset-x-0 bottom-0 z-30 box-content pb-[env(safe-area-inset-bottom)] lg:hidden')} />
      <Sheet open={abierto} onOpenChange={setAbierto}>
        <SheetContent side="left" showCloseButton={false} aria-describedby={undefined} onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }} className="w-full! max-w-none! gap-0 border-r-0! bg-background text-base">
          <div className="flex items-center justify-between gap-4 bg-petroleo px-5 pt-8 pb-5 text-white">
            <div className="min-w-0">
              <SheetTitle className="text-[2.1rem] leading-[1.1] font-black tracking-[-0.03em] text-white">Más</SheetTitle>
              <p className="mt-1">{[usuario.nombre, donde].filter(Boolean).join(', ')}</p>
              {usuario.es_demo && <p className="text-sm">Datos ficticios de demostración</p>}
            </div>
            <Isotipo />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3.5">
            <ul>
              {otros.map((e) => (
                <li key={e.a} className="border-t">
                  <Link to={e.a} onClick={() => setAbierto(false)} className={cn(estudiante ? 'min-h-16' : 'min-h-15', 'flex items-center gap-4 text-lg font-semibold [&_svg]:size-6')}>
                    <e.icono aria-hidden /><span className="flex-1">{e.texto}</span><Aviso n={e.aviso} className="px-2 text-[0.95rem] leading-6" /><ArrowRight aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 mb-4 grid gap-2.5">
              {tiempo}
              <Instalar />
              <SelectorTema texto variant="outline" className="h-13 text-base" />
              <Button variant="outline" className="h-13 text-base" onClick={() => { setAbierto(false); pedirSalida() }}>Cerrar sesión</Button>
            </div>
          </div>
          <Pestanas aria-label="Accesos rápidos" enlaces={cortos} avisosMas={avisosMas} enMas alMas={() => setAbierto(false)} alNavegar={() => setAbierto(false)} className={barra} />
        </SheetContent>
      </Sheet>
      {dialogo}
    </div>
  )
}
