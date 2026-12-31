import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { como, elegir, responder } from './ayuda'

const accesible = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect.soft(violations.map((v) => `${page.url()}: ${v.id} ${v.nodes[0].target}`)).toEqual([])
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${page.url()} desborda`).toBeLessThanOrEqual(0)
}

/** Deja al docente en «Preparar una clase» con la sección de estudiante.demo y C1.1. */
async function preparar(docente: Page, seccion: string) {
  await docente.goto('/clases')
  await elegir(docente.getByLabel('Sección', { exact: true }), seccion)
  const vieja = docente.getByRole('link', { name: 'Volver a la clase' })
  const tema = docente.getByLabel('Tema de hoy')
  await expect(tema.or(vieja)).toBeVisible()
  if (await vieja.count()) { // una corrida interrumpida pudo dejarla abierta
    await vieja.click()
    await terminar(docente)
    return preparar(docente, seccion)
  }
  await tema.selectOption('C1.1')
  await docente.getByLabel('Ejercicios', { exact: true }).selectOption('3')
}

async function terminar(docente: Page) {
  await docente.getByRole('button', { name: 'Terminar clase' }).click()
  await docente.getByRole('alertdialog').getByRole('button', { name: 'Terminar clase' }).click()
  await expect(docente.getByRole('button', { name: 'Dejar tarea' })).toBeVisible()
}

test('clase por equipos: pausa, ayuda, notas de 0 a 20 y el error de hoy', async ({ browser }) => {
  test.setTimeout(180_000)
  const docente = await como(browser, 'docente'), page = await como(browser, 'estudiante')
  await page.goto('/')
  const yo = (await (await page.request.get('/api/auth/yo')).json()).usuario
  await preparar(docente, yo.seccion)
  await docente.getByLabel('Cómo trabajarán').selectOption('equipos')
  await expect(docente.getByRole('button', { name: 'Empezar clase' })).toBeDisabled()
  await docente.getByRole('button', { name: 'MathPro los mezcla' }).click()
  await accesible(docente)
  await docente.getByRole('button', { name: 'Empezar clase' }).click()
  await expect(docente).toHaveURL(/clases\/\d+$/)

  await page.goto('/')
  await page.getByRole('link', { name: 'Ir a la clase' }).click()
  await expect(page.getByText('Ejercicio 1 de 3')).toBeVisible()
  await accesible(page)
  await page.getByRole('button', { name: 'Pedir ayuda a mi docente' }).click()
  await expect(docente.getByText('Pide ayuda')).toBeVisible({ timeout: 15_000 })
  await docente.getByRole('button', { name: 'Ya le ayudé' }).click()
  await expect(docente.getByText('Pide ayuda')).toHaveCount(0)

  await docente.getByRole('button', { name: 'Pausar' }).click()
  await expect(page.getByText('Mira a tu docente')).toBeVisible({ timeout: 15_000 })
  await accesible(docente)
  await docente.getByRole('button', { name: 'Reanudar' }).click()
  await expect(page.getByText('Mira a tu docente')).toHaveCount(0, { timeout: 15_000 })

  const enviar = page.getByRole('button', { name: 'Responder por el equipo' })
  const siguiente = page.getByRole('button', { name: /^(Siguiente ejercicio|Ver cómo nos fue)/ })
  const pensar = page.getByRole('region', { name: '¿Qué creen que pasó?' })
  let fallos = 0
  for (let n = 1; n <= 3; n++) {
    await expect(page.getByText(`Ejercicio ${n} de 3`, { exact: true })).toBeVisible()
    for (let i = 0; i < 2; i++) {
      await responder(page, 988 + i) // 988 y 989: alternativas distintas
      await enviar.click({ timeout: 10_000 })
      await expect(siguiente.or(pensar)).toBeVisible()
      if (await pensar.count()) {
        fallos++
        if (fallos === 1) await accesible(page)
        await pensar.getByRole('button', { name: 'Me apuré' }).click()
      }
      if (await siguiente.count()) break
    }
    await siguiente.click()
  }
  await expect(page.getByRole('heading', { name: '¡Terminaron!' })).toBeVisible()

  // La nota puesta a mano reemplaza a la del equipo; quien falta queda sin nota.
  const nota = docente.getByLabel(/^Nota de .*de 0 a 20$/).first()
  await expect(docente.getByText('Terminó', { exact: true })).toBeVisible({ timeout: 15_000 })
  await nota.fill('18.5')
  await nota.press('Enter')
  await expect(docente.getByText('Puesta por ti')).toBeVisible()
  await docente.getByLabel(/^Asistencia de/).nth(1).selectOption({ label: 'Faltó' })
  await expect(docente.getByText('Sin nota', { exact: true })).toBeVisible()
  await docente.getByRole('link', { name: 'El error de hoy' }).click()
  if (fallos) {
    await docente.getByRole('button', { name: 'Mostrar la explicación' }).click()
    await expect(docente.getByText(/^Respuesta equivocada/)).toBeVisible()
  }
  await accesible(docente)
  await docente.getByRole('link', { name: 'Volver a la clase' }).click()
  await terminar(docente)
  await expect(docente.getByText('Puesta por ti')).toBeVisible()
  await docente.getByRole('button', { name: 'Dejar tarea' }).click()
  await expect(docente.getByRole('dialog').getByLabel('Desempeño')).toHaveValue('C1.1')
  await docente.keyboard.press('Escape')

  await expect(page).toHaveURL(/\/notas$/, { timeout: 15_000 })
  await expect(page.getByText(/^Tu promedio en/)).toBeVisible()
  await accesible(page)
})

test('clase individual: practica, piensa su error y responde la pregunta de salida', async ({ browser }) => {
  test.setTimeout(180_000)
  const docente = await como(browser, 'docente'), page = await como(browser, 'estudiante')
  await page.goto('/')
  await preparar(docente, (await (await page.request.get('/api/auth/yo')).json()).usuario.seccion)
  await docente.getByRole('button', { name: 'Empezar clase' }).click()
  await expect(docente).toHaveURL(/clases\/\d+$/)
  await page.goto('/clase')
  await page.getByRole('button', { name: 'Empezar', exact: true }).click()
  await expect(page).toHaveURL(/practicas\/\d+/)
  await expect(page.getByRole('link', { name: 'Nunca he visto esto' })).toHaveAttribute('href', '/lecciones?desempeno=C1.1')
  await responder(page, 986)
  await page.getByRole('button', { name: /^(Responder|Comprobar)/ }).click()
  const pensar = page.getByRole('region', { name: '¿Qué crees que hiciste?' })
  await expect(pensar.or(page.getByText('¡Correcto!'))).toBeVisible()
  if (await pensar.count()) {
    await accesible(page)
    await pensar.getByRole('button', { name: 'No sé qué hice' }).click()
  }
  await docente.getByRole('button', { name: 'Pregunta de salida', exact: true }).click()
  await expect(page.getByText('Tu docente abrió la pregunta de salida')).toBeVisible({ timeout: 15_000 })
  await page.getByRole('link', { name: 'Ir a la clase' }).click()
  await page.getByRole('button', { name: 'Responder', exact: true }).click()
  await expect(page).toHaveURL(/practicas\/\d+/)
  await expect(page.getByRole('link', { name: 'Nunca he visto esto' })).toHaveCount(0)
  await terminar(docente)
  await expect(page).toHaveURL(/\/notas$/, { timeout: 15_000 })
})
