import type { ComponentType } from 'react'

export interface Reto<E> {
  texto: string
  /** Se comprueba sobre el estado real del simulador, no sobre un botón. */
  cumple: (e: E) => boolean
  ayuda: string
  /** Cambios que resuelven el reto desde `inicial`: los usa la prueba automática. */
  ejemplo: Partial<E>
}

export interface PropsVista<E> {
  estado: E
  /** Aplica un cambio parcial; con función recibe el estado vigente (para temporizadores y lanzamientos). */
  cambiar: (c: Partial<E> | ((e: E) => Partial<E>)) => void
}

export interface Simulador<E = any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  id: string
  desempeno: string
  titulo: string
  descripcion: string
  /** Qué observar al manipular el simulador. */
  guia: string[]
  inicial: E
  Vista: ComponentType<PropsVista<E>>
  retos: [Reto<E>, Reto<E>, Reto<E>]
}

/** Conserva el tipo del estado al declarar un simulador. */
export const simulador = <E,>(s: Simulador<E>) => s
