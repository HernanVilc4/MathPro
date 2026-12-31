import { expect, test } from '@playwright/test'

import { como, ingresar, saltarRecorrido } from './ayuda'

test('sin sesión no se entrega ningún dato', async ({ request }) => {
  for (const ruta of ['/api/panel', '/api/estudiantes/1/ficha', '/api/usuarios', '/api/mi/inicio', '/api/preguntas', '/api/investigacion/exportar/csv']) expect((await request.get(ruta)).status(), ruta).toBe(401)
})

test('el estudiante no accede a datos del personal ni de otros estudiantes', async ({ browser }) => {
  const page = await como(browser, 'estudiante')
  for (const ruta of ['/api/panel', '/api/estudiantes/2/ficha', '/api/usuarios', '/api/preguntas', '/api/alertas', '/api/investigacion', '/api/investigacion/exportar/csv', '/api/auditoria', '/api/parametros']) expect((await page.request.get(ruta)).status(), ruta).toBe(403)
  // Las prácticas, ejercicios e intentos ajenos no existen para él.
  for (let id = 1; id < 400; id += 57) expect([200, 404]).toContain((await page.request.get(`/api/mi/practicas/${id}`)).status())
  await page.goto('/usuarios')
  await expect(page).toHaveURL(/\/$/)
})

test('el docente no administra usuarios ni parámetros', async ({ browser }) => {
  const page = await como(browser, 'docente')
  await page.goto('/')
  const cabeceras = { 'X-CSRFToken': (await page.context().cookies()).find((c) => c.name === 'csrftoken')!.value }
  expect((await page.request.post('/api/usuarios', { data: { username: 'x', rol: 'administrador' }, headers: cabeceras })).status()).toBe(403)
  expect((await page.request.patch('/api/parametros', { data: { umbral_logrado: 10 }, headers: cabeceras })).status()).toBe(403)
  expect((await page.request.post('/api/observaciones', { data: { estudiante: 1, texto: 'sin token' } })).status()).toBe(403) // CSRF
  await page.goto('/parametros')
  await expect(page).toHaveURL(/\/$/)
})

test('clave incorrecta, recuperación y cierre de sesión', async ({ page }) => {
  await ingresar(page, 'demo20', 'clave-equivocada')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: 'Olvidé mi contraseña' }).click()
  await page.getByLabel('Usuario o código').fill('no-existe')
  await page.getByRole('button', { name: 'Pedir una clave temporal' }).click()
  await expect(page.getByRole('status')).toBeVisible() // no revela si la cuenta existe
  await ingresar(page, 'demo20')
  await saltarRecorrido(page)
  await expect(page.getByRole('navigation').first()).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Ingresa a tu espacio' })).toBeVisible()
  expect((await page.request.get('/api/mi/inicio')).status()).toBe(401)
})
