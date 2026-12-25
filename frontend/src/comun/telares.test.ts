import { expect, test } from 'vitest'

import { celdas, filasTejidas, tela } from './telares'

test('la tela crece con el porcentaje', () => {
  expect([null, 0, 1, 46, 58, 64, 72, 100].map((v) => filasTejidas(v, 24))).toEqual([0, 0, 1, 11, 14, 15, 17, 24])
})

test('los motivos coinciden con el diseño', () => {
  const fila = (codigo: 'C1' | 'C2' | 'C3' | 'C4', f: number) => celdas(codigo, 24).filter((x) => x[1] === f).map((x) => x[0])
  expect(fila('C1', 9)).toEqual([0, 1, 4, 5, 7, 8, 11, 12])
  expect(fila('C2', 2)).toEqual([0, 4, 5, 6, 10, 11, 12])
  expect(fila('C2', 7)).toEqual([2, 3, 4, 8, 9, 10])
  expect(fila('C3', 6)).toEqual([6])
  expect(fila('C4', 1)).toEqual([0, 1, 2, 4, 5, 6, 8, 9, 10, 12])
  expect(fila('C4', 4)).toEqual([4, 5, 6, 8, 9, 10])
  expect(fila('C4', 8)).toEqual([])
})

test('una tela repite su motivo hasta cubrir el ancho', () => {
  expect(tela('C3', 2, 1, 13, 26)).toContain('M130 10h10v10h-10z')
  expect(tela('C3', 2, 1, 13, 26).split('M')).toHaveLength(27)
})
