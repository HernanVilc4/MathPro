import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useTheme } from 'next-themes'
import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import { useDatos } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { CargaInicial, ErrorCarga } from './estados'

interface Sesion {
  usuario: Usuario | null
  entrar: (usuario: Usuario) => void
  salir: () => Promise<void>
}

const Contexto = createContext<Sesion | null>(null)
const YO = '/auth/yo'
const TEMA = { sistema: 'system', claro: 'light', oscuro: 'dark' } as const

/** Los datos de una persona no deben quedar en memoria para la siguiente que use el equipo.
 *  La consulta de sesión se conserva: si se borra, quien la observa no se entera del cambio. */
function cambiarPersona(cliente: QueryClient, usuario: Usuario | null) {
  cliente.removeQueries({ predicate: (q) => q.queryKey[0] !== YO })
  cliente.setQueryData([YO], { usuario })
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const cliente = useQueryClient()
  const { data, error, refetch } = useDatos<{ usuario: Usuario | null }>(YO)
  const { setTheme } = useTheme()
  const tema = data?.usuario?.tema

  useEffect(() => {
    if (tema) setTheme(TEMA[tema])
  }, [tema, setTheme])

  useEffect(() => {
    const vencida = () => {
      if (cliente.getQueryData<{ usuario: Usuario | null }>([YO])?.usuario) {
        cambiarPersona(cliente, null)
        toast.info('Tu sesión terminó por seguridad. Ingresa otra vez; tu avance está guardado.')
      }
    }
    window.addEventListener('sesion-vencida', vencida)
    return () => window.removeEventListener('sesion-vencida', vencida)
  }, [cliente])

  if (error) return <ErrorCarga error={error} reintentar={refetch} className="min-h-dvh" />
  if (!data) return <CargaInicial />

  const entrar = (usuario: Usuario) => cambiarPersona(cliente, usuario)
  const salir = async () => {
    try {
      await api.post('/auth/salir')
    } catch {
      toast.error('No se pudo cerrar la sesión. Revisa tu conexión e inténtalo otra vez.')
      return
    }
    cambiarPersona(cliente, null)
  }
  return <Contexto value={{ usuario: data.usuario, entrar, salir }}>{children}</Contexto>
}

export function useSesion() {
  return useContext(Contexto)!
}

/** Para páginas que solo existen con sesión iniciada. */
export function useUsuario() {
  return useSesion().usuario!
}
