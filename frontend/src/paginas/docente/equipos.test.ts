import { expect, test } from 'vitest'

import { mezclar, revisar } from './equipos'

const salon = (n: number) => Array.from({ length: n }, (_, i) => ({ id: i + 1, dominio: 100 - i }))

test('reparte a todos una sola vez, en equipos de 3 o 4', () => {
  for (const n of [3, 6, 7, 8, 9, 13, 30, 41]) {
    const equipos = mezclar(salon(n))
    expect(equipos.flat().sort((a, b) => a - b)).toEqual(salon(n).map((e) => e.id))
    expect(equipos.every((e) => e.length >= 3 && e.length <= 4), `${n}`).toBe(true)
  }
  expect(mezclar(salon(5)).map((e) => e.length).sort()).toEqual([2, 3])
})

test('mezcla niveles y deja a quien no tiene datos con quien va mejor', () => {
  expect(mezclar(salon(8))).toEqual([[1, 4, 5, 8], [2, 3, 6, 7]])
  expect(mezclar([{ id: 1, dominio: null }, ...salon(6).map((e) => ({ ...e, id: e.id + 1 }))])[0]).toEqual([2, 5, 6])
})

test('avisa quién falta y qué equipo no sirve, sin contar a los ausentes', () => {
  expect(revisar([1, 2, 3], { 1: 1, 2: 1 }).falta).toContain('Falta 1')
  expect(revisar([1, 2, 3], { 1: 1, 2: 1, 3: 2 }).falta).toContain('equipo 2')
  expect(revisar([1, 2], { 1: 3, 2: 3, 9: 1 })).toEqual({ equipos: [{ numero: 3, integrantes: [1, 2] }], falta: '' })
})
