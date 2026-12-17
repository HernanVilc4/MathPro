import { describe, expect, it } from 'vitest'

import { CARGADORES, CATALOGO } from './catalogo'

const modulos = await Promise.all(Object.values(CARGADORES).map((c) => c()))
const simuladores = modulos.flatMap((m) => m.default)

describe('laboratorio', () => {
  it('cada simulador del catálogo existe y corresponde a su desempeño', () => {
    expect(simuladores.map((s) => `${s.id} ${s.desempeno}`).sort()).toEqual(CATALOGO.map((s) => `${s.id} ${s.desempeno}`).sort())
  })
  it.each(simuladores.flatMap((s) => s.retos.map((r, i) => [`${s.id} reto-${i + 1}`, s, r] as const)))('%s: no viene resuelto y se puede resolver', (_, s, r) => {
    expect(r.cumple(s.inicial)).toBe(false)
    expect(r.cumple({ ...s.inicial, ...r.ejemplo })).toBe(true)
  })
})
