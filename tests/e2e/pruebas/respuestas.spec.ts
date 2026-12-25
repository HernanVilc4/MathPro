import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { como } from './ayuda'

const csrf = async (page: Page) => ({ 'X-CSRFToken': (await page.context().cookies()).find((c) => c.name === 'csrftoken')!.value })

test('el estudiante revisa cómo se resuelve la evaluación de su docente, pero no el examen oficial', async ({ browser }) => {
  const docente = await como(browser, 'docente'), page = await como(browser, 'estudiante')
  await docente.goto('/')
  const headers = await csrf(docente)
  const { seccion } = (await (await page.request.get('/api/auth/yo')).json()).usuario
  const secciones = (await (await docente.request.get('/api/secciones')).json()).results
  const banco = await (await docente.request.get('/api/preguntas?banco=practica&desempeno=C1.1')).json()
  const titulo = `Repaso e2e ${Date.now()}`
  const evaluacion = await (await docente.request.post('/api/evaluaciones', { headers, data: { tipo: 'docente', titulo, instrucciones: '', preguntas: banco.results.slice(0, 3).map((p: { id: number }) => p.id) } })).json()
  const aplicada = await docente.request.post('/api/aplicaciones', {
    headers, data: { evaluacion: evaluacion.id, seccion: secciones.find((s: object) => JSON.stringify(s).includes(seccion)).id, habilitada: true, duracion_min: 20, intentos_maximos: 1 },
  })
  expect(aplicada.ok(), await aplicada.text()).toBe(true)

  await page.goto('/evaluaciones')
  const { id } = (await (await page.request.get('/api/mi/evaluaciones')).json()).find((e: { titulo: string }) => e.titulo === titulo)
  const intento = await (await page.request.post(`/api/mi/evaluaciones/${id}/iniciar`, { headers: await csrf(page) })).json()
  await page.goto(`/rendir/${intento.id}`)
  await expect(page.getByRole('heading', { name: 'Pregunta 1 de 3' })).toBeVisible()
  const opcion = page.getByRole('main').getByRole('radio').first(), campo = page.getByRole('main').getByRole('textbox')
  await expect(opcion.or(campo)).toBeVisible()
  if (await opcion.count()) await opcion.check({ force: true })
  else await campo.fill('987654')
  await page.getByRole('button', { name: 'Entregar' }).first().click()
  const ventana = page.getByRole('alertdialog')
  await expect(ventana).toContainText('en blanco')
  await ventana.getByRole('button', { name: 'Seguir revisando' }).click()
  await expect(ventana).toBeHidden()
  await page.getByRole('button', { name: 'Entregar' }).first().click()
  await ventana.getByRole('button', { name: 'Entregar' }).click()

  await page.getByRole('link', { name: 'Ver mis respuestas' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Tus respuestas' })).toBeVisible()
  await page.getByRole('button', { name: 'En blanco (2)' }).click()
  await expect(page.getByText('Ver procedimiento')).toHaveCount(2)
  await page.getByText('Ver procedimiento').first().click()
  await expect(page.getByText('Así se resuelve').first()).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(violations.map((v) => `${v.id} ${v.nodes[0].target}`)).toEqual([])

  const oficial = (await (await page.request.get('/api/mi/evaluaciones')).json()).find((e: { tipo: string; intento: number | null; nota: number | null }) => e.tipo === 'pretest' && e.nota !== null)
  await page.goto(`/rendir/${oficial.intento}/respuestas`)
  await expect(page.getByText('correctas', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver mis respuestas' })).toHaveCount(0)
  await expect(page.getByText('Ver procedimiento')).toHaveCount(0)
})
