import { expect, test } from 'vitest'

import { fallos } from './ComoResuelve'

const paso = { texto: '', pide: true }
test('dice qué escribió mal en cada paso', () => {
  expect(fallos({ ...paso, intentos: 2, acerto: false, respuestas: ['12', '14'] })).toBe('escribió 12 y 14')
  expect(fallos({ ...paso, intentos: 2, acerto: true, respuestas: ['12', '15'] })).toBe('escribió 12')
  expect(fallos({ ...paso, intentos: 2, acerto: false, respuestas: [] })).toBe('falló 2 veces')
  expect(fallos({ ...paso, intentos: 2, acerto: true, respuestas: ['15'] })).toBe('falló 1 vez') // empezó antes de guardar las respuestas
  expect(fallos({ ...paso, intentos: 1, acerto: true, respuestas: ['15'] })).toBe('')
  expect(fallos({ texto: '', pide: false })).toBe('')
})
