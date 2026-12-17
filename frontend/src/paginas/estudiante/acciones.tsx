import type { ComponentProps } from 'react'
import { useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Girando } from '@/comun/estados'
import { api } from '@/lib/api'
import { cliente, useAccion } from '@/lib/datos'
import type { Practica } from '@/lib/tipos'
import type { Inicio } from './datos'

type Cuerpo = { asignacion: number } | { desempeno: string; tipo?: string; dificultad?: number | null }

/** Crea la práctica en el servidor y entra en ella. */
export function EmpezarPractica({ cuerpo, children, ...resto }: { cuerpo: Cuerpo } & ComponentProps<typeof Button>) {
  const navegar = useNavigate()
  const crear = useAccion(() => api.post<Practica>('/mi/practicas', cuerpo), {
    alTerminar: (p) => {
      cliente.setQueryData([`/mi/practicas/${p.id}`], p)
      navegar(`/practicas/${p.id}`)
    },
  })
  return <Button {...resto} disabled={crear.isPending} onClick={() => crear.mutate()}>{crear.isPending && <Girando />}{children}</Button>
}

export function rutaDeSiguiente(s: NonNullable<Inicio['siguiente']>) {
  if (!s.id) return '/lecciones'
  return s.tipo === 'practica' ? `/practicas/${s.id}` : `/lecciones/${s.id}`
}
