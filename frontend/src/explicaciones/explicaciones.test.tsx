import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { C1 } from './c1'
import { C2 } from './c2'
import { C3 } from './c3'
import { C4 } from './c4'
import { hablado } from './Explicacion'

const TODAS = { ...C1, ...C2, ...C3, ...C4 }
const codigos = [1, 2, 3, 4].flatMap((c) => [1, 2, 3, 4, 5].flatMap((d) => [`C${c}.${d}`, `C${c}.${d}b`]))

it('hay una explicación para cada lección y su alternativa', () => { expect(Object.keys(TODAS).sort()).toEqual(codigos.sort()) })

describe.each(Object.entries(TODAS))('%s', (_, escenas) => {
  it.each(escenas.map((x, i) => [i + 1, x] as const))('escena %i', (_n, x) => {
    const e = x.e ?? {}
    expect(x.i).toBeTruthy()
    if (x.op) {
      expect(x.op.filter((o) => o[2])).toHaveLength(1)
      expect(x.op.every((o) => o[1].length > 10)).toBe(true)
    } else {
      expect(x.haz && x.ok && x.sol && x.c?.length).toBeTruthy()
      expect(x.ok!(e)).toBe(false)
      expect(x.ok!({ ...e, ...x.sol })).toBe(true)
    }
    const fin = { ...e, ...x.sol }
    for (const f of [0, 0.31, 0.77, 1]) {
      const s = Object.fromEntries(Object.keys(fin).map((k) => [k, e[k] + (fin[k] - e[k]) * f]))
      expect(renderToStaticMarkup(<>{x.v(s, f ? fin : e)}</>)).not.toMatch(/NaN|undefined|Infinity/)
    }
    // Cada control, en sus dos extremos, también se dibuja.
    for (const c of x.c ?? []) if ('min' in c) for (const v of [c.min, c.max]) { const s = { ...e, [c.k]: v }; expect(renderToStaticMarkup(<>{x.v(s, s)}</>)).not.toMatch(/undefined|Infinity/) }
    expect(hablado([x.t, x.haz, x.i, ...(x.op ?? []).flat()].join(' '))).not.toMatch(/[\\${}^]/)
  })
})
