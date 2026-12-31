import { useDatos } from '@/lib/datos'
import type { CodigoC, Ejercicio } from '@/lib/tipos'

export interface MiClase {
  id: number
  modo: 'individual' | 'equipos'
  docente: string | null
  pausada: boolean
  presente: boolean
  ayuda: boolean
  diagnostico_pendiente: boolean
  desempeno: { codigo: string; nombre: string; competencia: CodigoC }
  /** La pregunta de salida está abierta y todavía no la termina. */
  salida: boolean
  practica: number | null
  practica_terminada: boolean
  equipo: { numero: number; integrantes: { nombre: string; yo: boolean }[]; turno: string | null; ejercicios: Ejercicio[]; nota: number | null } | null
}

/** Con clase se pregunta cada 5 segundos; sin ella, cada 30. */
export const useClase = () => useDatos<{ clase: MiClase | null }>('/mi/clase', { cada: (d) => (d?.clase ? 5_000 : 30_000) })
