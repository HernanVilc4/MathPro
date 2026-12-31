import { expect, test } from 'vitest'

import { buscarTareas, NOTAS, PAGINAS, paginaDe, TAREAS } from './notas'

const fuentes = Object.entries(import.meta.glob<string>(['./*.tsx', '../../comun/*.tsx', '../../lib/*.ts'], { query: '?raw', import: 'default', eager: true })).filter(([r]) => !r.includes('Guia')).map(([, t]) => t).join('\n')

test('cada nota explica un texto que existe en las pantallas', () => {
  expect(Object.keys(NOTAS).filter((n) => !fuentes.includes(n))).toEqual([])
})

test('los controles que se citan entre comillas existen', () => {
  const citas = [...PAGINAS.flatMap((p) => p.pasos), ...TAREAS.map((t) => t.como)].flatMap((t) => [...t.matchAll(/«(.+?)»/g)].map((m) => m[1]))
  expect(citas.filter((c) => !fuentes.includes(c))).toEqual([])
})

test('busca sin tildes y en cualquier orden', () => {
  expect(buscarTareas('contrasena nueva').map((t) => t.a)).toContain('/cuenta')
  expect(buscarTareas('papá')).toEqual([])
  expect(paginaDe('/estudiantes/5').titulo).toBe('Ficha del estudiante')
  expect(paginaDe('/').titulo).toBe('Panel')
})
