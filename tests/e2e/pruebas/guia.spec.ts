import { expect, test } from '@playwright/test'

import { ingresar, sesion } from './ayuda'

test('la guía recibe al docente una sola vez y lleva a cada tarea', async ({ page }) => {
  await ingresar(page, 'docente.demo')
  const recorrido = page.getByRole('dialog', { name: /^Hola/ })
  await expect(recorrido).toContainText('1 de 8')
  await page.getByRole('button', { name: 'Empezar' }).click()
  for (let i = 2; i < 8; i++) {
    await expect(page.getByRole('dialog')).toContainText(`${i} de 8`)
    await page.getByRole('button', { name: 'Siguiente' }).click()
  }
  await page.getByRole('button', { name: 'Listo' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await page.getByRole('button', { name: 'Guía' }).click()
  await page.getByLabel('¿Qué quieres hacer?').fill('contrasena estudiante')
  await page.getByRole('link', { name: 'Dar una clave nueva a un estudiante' }).click()
  await expect(page).toHaveURL(/\/estudiantes$/)
})

test.describe('notas', () => {
  test.use({ storageState: sesion('docente') })
  test('aparecen con el cursor y con el teclado, y se pueden quitar', async ({ page }) => {
    await page.goto('/')
    const boton = page.getByRole('button', { name: 'Reporte PDF' })
    const nota = page.getByRole('tooltip')
    await boton.hover()
    await expect(nota).toContainText('informe del grupo')
    await expect(boton).toHaveAccessibleDescription(/informe del grupo/)
    await page.keyboard.press('Escape')
    await expect(nota).toHaveCount(0)
    await page.getByRole('button', { name: 'Más filtros' }).focus()
    await page.keyboard.press('Tab')
    await expect(nota).toContainText('informe del grupo')

    await page.getByRole('button', { name: 'Guía' }).click()
    await page.getByRole('switch', { name: 'Mostrar notas al pasar el cursor' }).click()
    await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
    await boton.hover()
    await page.waitForTimeout(900)
    await expect(nota).toHaveCount(0)
  })
})
