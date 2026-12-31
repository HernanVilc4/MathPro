import { expect, it } from 'vitest'

import { vence } from './formato'

it('avisa del vencimiento según el día de Perú, no el de UTC', () => {
  const ahora = new Date('2026-05-10T21:00:00-05:00') // en UTC ya es día 11
  expect(vence('2026-05-10T23:59:00-05:00', ahora)).toBe('Vence hoy')
  expect(vence('2026-05-11T23:00:00-05:00', ahora)).toBe('Vence mañana')
  expect(vence('2026-05-12T00:30:00-05:00', ahora)).toBeNull()
  expect(vence('2026-05-10T20:00:00-05:00', ahora)).toBe('Ya venció')
})
