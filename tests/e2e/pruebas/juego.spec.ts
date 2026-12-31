import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { ingresar } from './ayuda'

/** Pide pistas hasta llenar el tablero: el navegador no conoce la solución. */
async function resolver(page: Page) {
  const comprobar = page.getByRole('button', { name: 'Comprobar' })
  while (await comprobar.isDisabled()) {
    const vacias = page.getByRole('button', { name: /^Casilla .*: vacía/ })
    const antes = await vacias.count()
    await page.getByRole('button', { name: 'Pista' }).click()
    await expect(vacias).toHaveCount(antes - 1)
  }
  await comprobar.click()
}

async function revisar(page: Page, lugar: string) {
  await page.waitForLoadState('networkidle')
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect.soft(violations.map((v) => `${lugar}: ${v.id} ${v.nodes[0].target}`)).toEqual([])
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${lugar} desborda`).toBeLessThanOrEqual(0)
}

test('Crucinúmeros: del primer nivel a uno con pregunta del tema', async ({ page, isMobile }, info) => {
  test.setTimeout(150_000)
  await ingresar(page, isMobile ? 'demo23' : 'demo22')
  await expect(page.getByRole('navigation').first()).toBeVisible()
  await page.goto('/juego')
  await expect(page.getByRole('heading', { level: 1, name: 'Crucinúmeros' })).toBeVisible()
  await revisar(page, 'camino')
  await page.screenshot({ path: info.outputPath('camino.png') })

  await page.goto('/juego/1')
  const casilla = page.getByRole('button', { name: /^Casilla / }).first()
  const ficha = page.getByRole('group', { name: 'Fichas' }).getByRole('button').first()
  await expect(casilla).toBeVisible()
  if (await page.getByRole('button', { name: 'Deshacer' }).isDisabled()) {
    // Con teclado: casilla, ficha y deshacer.
    await casilla.press('Enter')
    await ficha.press('Enter')
    await expect(ficha).toHaveAccessibleName(/ya usada/)
    await page.reload()
    await expect(ficha, 'lo puesto se conserva al recargar').toHaveAccessibleName(/ya usada/)
    await casilla.click()
    await page.getByRole('button', { name: 'Quitar' }).click()
    await expect(ficha).not.toHaveAccessibleName(/ya usada/)
  }
  for (let n = 1; n <= 6; n++) {
    await expect(page.getByRole('heading', { level: 1, name: `Nivel ${n}`, exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Comprobar' })).toBeVisible()
    if (n === 4) {
      const pregunta = page.getByRole('region', { name: 'Pregunta A' })
      if (isMobile) {
        await expect(pregunta).toBeHidden()
        await page.getByRole('button', { name: 'Ver pregunta' }).click()
        await revisar(page, 'pregunta')
        await page.screenshot({ path: info.outputPath('pregunta.png') })
        await expect(page.getByRole('group', { name: 'Fichas' }), 'las fichas siguen a la vista').toBeInViewport({ ratio: 1 })
        await page.getByRole('button', { name: 'Ver tablero' }).click()
      }
      await expect(pregunta).toBeVisible({ visible: !isMobile })
    }
    if (n === 4 || n === 6) {
      await revisar(page, `nivel ${n}`)
      await page.screenshot({ path: info.outputPath(`nivel${n}.png`), fullPage: true })
    }
    await resolver(page)
    await expect(page.getByRole('heading', { name: `¡Nivel ${n} superado!` })).toBeVisible()
    if (n === 6) {
      await page.getByText('Cómo se resolvía la pregunta A').click()
      await revisar(page, 'superado')
      await page.screenshot({ path: info.outputPath('superado.png'), fullPage: true })
    }
    await page.getByRole('link', { name: 'Siguiente nivel' }).click()
  }
})
