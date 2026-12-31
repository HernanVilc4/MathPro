import { describe, expect, it } from 'vitest'

import { recuperar, seCumple, usadas, type Casilla, type Tablero } from './crucigrama'

const c = (valor: string | null): Casilla => ({ x: 0, y: 0, valor, pregunta: null })

describe('crucinúmeros', () => {
  it('revisa cada operación solo cuando está completa', () => {
    const casillas = [c('1 200'), c(null), c('300')]
    expect(seCumple([0, '÷', 1, 2], casillas, {})).toBeNull()
    expect(seCumple([0, '÷', 1, 2], casillas, { 1: '4' })).toBe(true)
    expect(seCumple([0, '÷', 1, 2], casillas, { 1: '5' })).toBe(false)
    expect(seCumple([0, '+', 1, 2], [c('0.1'), c('0.2'), c('0.3')], {})).toBe(true)
  })
  it('cuenta por separado las fichas repetidas', () => {
    expect(usadas(['1', '1', '7'], { 3: '1' })).toEqual([true, false, false])
  })
  it('recupera solo lo que es de este tablero', () => {
    const t = { id: 5, fichas: ['4'], casillas: [c(null), c('2')] } as Tablero
    expect(recuperar(JSON.stringify({ id: 5, colocadas: { 0: '4', 1: '4', 9: '4' } }), t)).toEqual({ 0: '4' })
    expect(recuperar(JSON.stringify({ id: 6, colocadas: { 0: '4' } }), t)).toEqual({})
    expect(recuperar('no es json', t)).toEqual({})
  })
})
