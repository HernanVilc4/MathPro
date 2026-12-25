import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { ThemeProvider } from 'next-themes'
import { Component, Suspense, lazy, type ReactNode } from 'react'
import { BrowserRouter } from 'react-router'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { CargaInicial, FalloGeneral } from '@/comun/estados'
import { ProveedorSesion, useSesion } from '@/comun/sesion'
import { cliente } from '@/lib/datos'
import Ingreso from '@/paginas/Ingreso'

const CambiarClave = lazy(() => import('@/paginas/CambiarClave'))
const ESPACIOS = {
  estudiante: lazy(() => import('@/paginas/estudiante/Espacio')),
  docente: lazy(() => import('@/paginas/docente/Espacio')),
  administrador: lazy(() => import('@/paginas/docente/Espacio')),
}

class Barrera extends Component<{ children: ReactNode }, { fallo: boolean }> {
  state = { fallo: false }
  static getDerivedStateFromError() { return { fallo: true } }
  render() {
    return this.state.fallo ? <FalloGeneral /> : this.props.children
  }
}

function Contenido() {
  const { usuario } = useSesion()
  if (!usuario) return <Ingreso />
  if (usuario.debe_cambiar_clave) return <CambiarClave />
  const Espacio = ESPACIOS[usuario.rol]
  return <Espacio />
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange scriptProps={{ type: "application/json" }}>
      <QueryClientProvider client={cliente}>
        <MotionConfig reducedMotion="user">
          <TooltipProvider>
            <Barrera>
              <BrowserRouter>
                <ProveedorSesion>
                  <Suspense fallback={<CargaInicial />}><Contenido /></Suspense>
                </ProveedorSesion>
              </BrowserRouter>
            </Barrera>
            <Toaster position="top-right" closeButton expand />
          </TooltipProvider>
        </MotionConfig>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
