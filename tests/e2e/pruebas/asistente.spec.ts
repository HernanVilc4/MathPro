import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { aviso, sesion } from './ayuda'

test.use({ storageState: sesion('docente') })

const EJERCICIO = {
  enunciado: 'Resuelve $2x = 10$.', alternativas: [], respuesta: '5', procedimiento: ['$x = 10 \\div 2 = 5$'],
  visual: { tipo: 'barras', titulo: 'Ventas', x: ['Lunes', 'Martes'], series: [{ nombre: 'Panes', valores: [4, 7] }], alt: 'Ventas: lunes 4, martes 7' },
}

/** Respuestas de la IA simuladas: la prueba no depende de tener un proveedor ni gasta consultas. */
async function conIA(page: Page) {
  await page.route('**/api/auth/yo', async (r) => {
    const respuesta = await r.fetch()
    const datos = await respuesta.json()
    await r.fulfill({ response: respuesta, json: { ...datos, usuario: { ...datos.usuario, tutor_ia: true } } })
  })
  await page.route(/resumen-ia/, (r) => r.fulfill({ json: { texto: '**Qué repasar**\n- Porcentajes: 3 estudiantes.' } }))
  await page.route(/mensaje-ia/, (r) => r.fulfill({ json: { texto: 'Buenos días. Soy docente de Matemática.' } }))
  await page.route(/clase-ia/, (r) => r.fulfill({ json: { texto: '**Propósito**\nResolver ecuaciones.', ejercicios: [EJERCICIO, EJERCICIO] } }))
}

const revisar = async (page: Page, nombre: string) => {
  await page.screenshot({ path: test.info().outputPath(`${nombre}.png`) })
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([])
}

test('resúmenes, mensaje al apoderado y clase de refuerzo con IA', async ({ page }) => {
  await conIA(page)
  const ventana = page.getByRole('dialog')
  await page.goto('/')
  await page.getByRole('button', { name: 'Errores de la semana' }).click()
  await expect(ventana.getByText('Porcentajes: 3 estudiantes.')).toBeVisible()
  await revisar(page, 'salon')
  await page.keyboard.press('Escape')
  await revisar(page, 'panel')

  await page.goto('/estudiantes')
  await page.getByLabel('Buscar').fill('estudiante.demo')
  await page.getByRole('row').filter({ hasText: 'estudiante.demo' }).getByRole('link').first().click()
  await page.getByRole('button', { name: 'Resumen con IA' }).click()
  await expect(ventana.getByText('Qué repasar')).toBeVisible()
  await page.keyboard.press('Escape')
  const apoderado = page.getByRole('region', { name: 'Apoderado' })
  const cambiar = async (numero: string) => {
    await apoderado.getByRole('button', { name: /^(Cambiar|Agregar) número$/ }).click()
    await ventana.getByLabel(/^Celular/).fill(numero)
    await ventana.getByRole('button', { name: 'Guardar' }).click()
    await expect(ventana).toHaveCount(0)
  }
  await cambiar('987654321')
  await apoderado.getByRole('button', { name: /^Redactar mensaje/ }).click()
  await ventana.getByLabel('Mensaje').fill('Buenos días, ¿cómo está?')
  await expect(ventana.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', `https://wa.me/51987654321?text=${encodeURIComponent('Buenos días, ¿cómo está?')}`)
  await revisar(page, 'mensaje')
  await page.keyboard.press('Escape')
  await revisar(page, 'ficha')
  await cambiar('')

  await page.goto('/actividades/grupos')
  await page.getByRole('button', { name: 'Preparar clase' }).click()
  await expect(ventana.getByRole('heading', { name: 'Ficha para los estudiantes' })).toBeVisible()
  await revisar(page, 'clase')
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText('Respuestas, solo para el docente')).toBeVisible()
  await expect(ventana).toBeHidden()
  await page.pdf({ path: test.info().outputPath('clase.pdf'), preferCSSPageSize: true })
})

test('cambiar una pregunta y copiarla desde una foto', async ({ page }) => {
  await conIA(page)
  await page.goto('/preguntas')
  await page.getByRole('main').getByRole('link', { name: /pregunta \d+|Ver|Abrir/i }).first().click()
  await expect(page).toHaveURL(/preguntas\/\d+$/)
  let pedido: unknown
  await page.route(/\/variante$/, (r) => { pedido = r.request().postDataJSON(); return r.fulfill({ status: 201, json: { id: 5 } }) })
  await page.getByRole('button', { name: 'Cambiar con IA' }).click()
  await page.getByLabel('¿Cómo la quieres?').selectOption('facil')
  await revisar(page, 'cambiar')
  await page.getByRole('dialog').getByRole('button', { name: 'Crear pregunta' }).click()
  await expect(page).toHaveURL(/preguntas\/5$/)
  expect(pedido).toEqual({ cambio: 'facil' })

  await page.goto('/preguntas')
  await page.route(/desde-foto$/, (r) => r.fulfill({ status: 201, json: { creadas: 2, leidas: 3 } }))
  await page.getByRole('button', { name: 'Desde una foto' }).click()
  await page.getByRole('dialog').locator('input[type=file]').setInputFiles({ name: 'libro.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('foto') })
  await revisar(page, 'foto')
  await page.getByRole('button', { name: 'Copiar preguntas' }).click()
  await aviso(page, 'Se copiaron 2 de 3 preguntas')
  await expect(page).toHaveURL(/estado=pendiente/)
  await revisar(page, 'banco')
})
