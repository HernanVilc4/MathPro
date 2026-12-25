import { expect, test } from 'vitest'

import { describir } from './evolucion'

test('el historial muestra el nombre del simulador y tutea al estudiante', () => {
  expect(describir('Laboratorio «fracciones»: reto-1')).toBe('Laboratorio «Fracciones y porcentajes»: actividad 1')
  expect(describir('Laboratorio «retirado»: reto-2')).toBe('Laboratorio «retirado»: actividad 2')
  expect(describir('Rindió «Examen final»')).toBe('Rindió «Examen final»')
  expect(describir('Rindió «Examen final»', true)).toBe('Rendiste «Examen final»')
})
