import type { Escena } from './tipos'

/** Una explicación por desempeño (C1.1) y otra para su «otra forma de explicarlo» (C1.1b). */
export const clave = (codigo: string, alternativa: boolean) => codigo + (alternativa ? 'b' : '')

/** Cada competencia se descarga solo cuando se abre una de sus lecciones. */
export async function escenasDe(codigo: string, alternativa: boolean): Promise<Escena[] | null> {
  const c = codigo.slice(0, 2)
  const todas = c === 'C1' ? (await import('./c1')).C1 : c === 'C2' ? (await import('./c2')).C2 : c === 'C3' ? (await import('./c3')).C3 : c === 'C4' ? (await import('./c4')).C4 : {}
  return (todas as Record<string, Escena[]>)[clave(codigo, alternativa)] ?? null
}
