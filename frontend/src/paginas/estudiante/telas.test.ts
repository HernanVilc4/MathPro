import { expect, test } from 'vitest'

import type { InfoNivel } from './crucigrama'
import { enFilas } from './telas'

const nivel = (n: number, tipo: InfoNivel['tipo'], codigo?: string) =>
  ({ nivel: n, tipo, dificultad: 1, estrellas: null, desempeno: codigo ? { codigo } : null }) as InfoNivel

test('cada tema es una fila y el repaso se queda donde cae', () => {
  const niveles = [
    nivel(1, 'arranque'), nivel(2, 'arranque'), nivel(3, 'arranque'),
    nivel(12, 'tema', 'C2.1'), nivel(13, 'tema', 'C2.1'), nivel(14, 'tema', 'C1.4'), nivel(15, 'repaso'), nivel(16, 'tema', 'C1.4'),
    ...[78, 79, 80, 81, 82].map((n) => nivel(n, 'mixto')),
  ]
  expect(enFilas(niveles).map((f) => f.niveles.map((n) => n.nivel))).toEqual([[1, 2, 3], [12, 13], [14, 15, 16], [78, 79, 80, 81], [82]])
})
