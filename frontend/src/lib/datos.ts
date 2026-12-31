import { QueryClient, keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'

import { ErrorApi, api } from './api'

export const cliente = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (veces, error) => veces < 2 && error instanceof ErrorApi && (error.estado === 0 || error.estado >= 500),
    },
  },
})

/** La clave de cada consulta es su URL. `efimera`: al volver a la página se pide de nuevo al servidor. `cada`: milisegundos entre consultas, para lo que cambia en vivo. */
export function useDatos<T>(ruta: string | null, { conservar = false, efimera = false, cada }: { conservar?: boolean; efimera?: boolean; cada?: (datos?: T) => number | false } = {}) {
  return useQuery<T, ErrorApi>({
    queryKey: [ruta],
    queryFn: () => api.get<T>(ruta!),
    enabled: ruta !== null,
    placeholderData: conservar ? keepPreviousData : undefined,
    ...(efimera && { gcTime: 0 }),
    ...(cada && { refetchInterval: (q) => cada(q.state.data), refetchOnWindowFocus: 'always' as const }),
  })
}

export function refrescar(...prefijos: string[]) {
  return cliente.invalidateQueries({ predicate: (q) => prefijos.some((p) => String(q.queryKey[0]).startsWith(p)) })
}

interface OpcionesAccion<R, V> {
  exito?: string | ((r: R) => string)
  refresca?: string[]
  alTerminar?: (r: R, v: V) => void
  /** Los errores por campo los muestra el formulario. */
  silenciarValidacion?: boolean
}

export function useAccion<R = unknown, V = void>(fn: (v: V) => Promise<R>, o: OpcionesAccion<R, V> = {}) {
  return useMutation<R, ErrorApi, V>({
    mutationFn: fn,
    onSuccess: (r, v) => {
      if (o.refresca) refrescar(...o.refresca)
      o.alTerminar?.(r, v)
      // Al final: cuando aparece el aviso, la pantalla ya muestra el resultado.
      if (o.exito) toast.success(typeof o.exito === 'function' ? o.exito(r) : o.exito)
    },
    onError: (e) => {
      if (!(o.silenciarValidacion && Object.keys(e.campos).length)) toast.error(e.message)
    },
  })
}
