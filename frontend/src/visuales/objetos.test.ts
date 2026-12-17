import { expect, test } from 'vitest'

import { apilar } from './objetos'

test('la balanza apila todos los bloques sin salirse del platillo', () => {
  for (const [x, u] of [[0, 0], [5, 4], [2, 22], [0, 40]]) {
    const filas = apilar({ x, u })
    expect(filas.flat().filter((b) => b.b === 'x')).toHaveLength(x)
    expect(filas.flat().filter((b) => b.b === '1')).toHaveLength(u)
    for (const b of filas.flat()) expect(b.x + (b.b === 'x' ? 26 : 17)).toBeLessThanOrEqual(126)
  }
  expect(apilar({ x: 2, u: 22 })).toHaveLength(5)
})
