import { expect, test } from 'vitest'

import { aFilas, deFilas } from './figuras'

test('convierte celdas pegadas en tabla o gráfico y vuelve al mismo texto', () => {
  const texto = 'Día\tA\tB\nLunes\t1\t2.5\nMartes\t3\t4'
  for (const tipo of ['tabla', 'barras', 'lineas'] as const) {
    const figura = aFilas(tipo, texto)
    expect(typeof figura).toBe('object')
    expect(deFilas(figura as never)).toBe(texto)
  }
  expect(aFilas('barras', 'Día;A\nLunes;2,5')).toMatchObject({ x: ['Lunes'], series: [{ nombre: 'A', valores: [2.5] }] })
})

test('rechaza datos incompletos o que no son números', () => {
  expect(aFilas('tabla', 'solo')).toMatch(/fila de títulos/)
  expect(aFilas('tabla', 'a\tb\n1')).toMatch(/misma cantidad/)
  expect(aFilas('barras', 'a\tb\nx\tmucho')).toMatch(/números/)
  expect(aFilas('barras', 'a\tb\nx\t')).toMatch(/números/)
})
