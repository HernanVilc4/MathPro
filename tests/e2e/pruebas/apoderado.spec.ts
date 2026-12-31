import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { como, sesion } from './ayuda'

test.use({ storageState: sesion('docente') })

test('el estudiante registra una vez el WhatsApp de su apoderado y solo el docente lo cambia', async ({ page, browser }) => {
  await page.goto('/estudiantes')
  await page.getByLabel('Buscar').fill('estudiante.demo')
  await page.getByRole('row').filter({ hasText: 'estudiante.demo' }).getByRole('link').first().click()
  const apoderado = page.getByRole('region', { name: 'Apoderado' })
  const cambiar = async (numero: string) => {
    await apoderado.getByRole('button', { name: /^(Cambiar|Agregar) número$/ }).click()
    await page.getByRole('dialog').getByLabel(/^Celular/).fill(numero)
    await page.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await cambiar('') // una corrida anterior pudo dejar un número
  await expect(apoderado.getByText('Falta el WhatsApp del apoderado')).toBeVisible()

  const estudiante = await como(browser, 'estudiante')
  await estudiante.goto('/perfil')
  const campo = estudiante.getByLabel('Celular de tu mamá, papá o apoderado')
  const registrar = async (numero: string) => {
    await campo.fill(numero)
    await estudiante.getByRole('button', { name: 'Registrar número' }).click()
    await estudiante.getByRole('alertdialog').getByRole('button', { name: 'Sí, registrar' }).click()
  }
  await registrar('12345')
  await expect(estudiante.getByText(/celular de 9 dígitos que empiece con 9/)).toBeVisible()
  expect((await new AxeBuilder({ page: estudiante }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([])
  await registrar('987 654 321')
  await expect(estudiante.getByText(/^987\s654\s321$/)).toBeVisible()
  await expect(campo).toHaveCount(0)
  await estudiante.context().close()

  await page.reload()
  await expect(apoderado.getByRole('link', { name: /WhatsApp 987\s654\s321/ })).toHaveAttribute('href', 'https://wa.me/51987654321')
  await cambiar('912345678')
  await expect(apoderado.getByRole('link', { name: /WhatsApp 912\s345\s678/ })).toBeVisible()
  await cambiar('')
  await expect(apoderado.getByText('Falta el WhatsApp del apoderado')).toBeVisible()
})
