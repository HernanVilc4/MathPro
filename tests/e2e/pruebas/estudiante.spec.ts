import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { como, elegir, ingresar, rendirExamen, responder, SECCION } from './ayuda'

// Recorrido completo: la administración crea la cuenta y el estudiante va del diagnóstico al examen final.
test('diagnóstico, ruta, lección, práctica y examen final', async ({ browser, page }) => {
  test.setTimeout(300_000)
  let codigo = ''
  let clave = ''

  await test.step('la administración crea la cuenta', async () => {
    const admin = await como(browser, 'admin')
    await admin.goto('/usuarios')
    await admin.getByRole('button', { name: 'Crear usuario' }).click()
    const ventana = admin.getByRole('dialog')
    await expect(ventana.getByLabel('Usuario o código')).toHaveCount(0)
    await ventana.getByLabel('Nombres').fill('Estudiante')
    await ventana.getByLabel('Apellidos').fill('De Prueba')
    await elegir(ventana.getByLabel('Sección'), SECCION)
    await ventana.getByRole('button', { name: 'Guardar' }).click()
    await expect(admin.getByRole('heading', { name: 'Clave temporal' })).toBeVisible()
    codigo = await admin.getByRole('dialog').locator('dd').first().innerText()
    expect(codigo).toMatch(new RegExp(`^${new Date().getFullYear()}\\d{4}$`))
    clave = await admin.getByRole('dialog').locator('dd').last().innerText()
    await admin.context().close()
  })

  await test.step('el primer ingreso obliga a cambiar la clave', async () => {
    await ingresar(page, codigo, clave)
    await page.getByLabel('Contraseña actual').fill(clave)
    await page.getByLabel('Contraseña nueva', { exact: true }).fill('Cometa-azul-73')
    await page.getByLabel('Repite la contraseña nueva').fill('Cometa-azul-73')
    await page.getByRole('button', { name: 'Guardar y entrar' }).click()
  })

  await test.step('la bienvenida saluda una sola vez y lleva al diagnóstico', async () => {
    await expect(page.getByRole('heading', { name: 'Hola, Estudiante' })).toBeVisible()
    for (const [width, colorScheme] of [[390, 'light'], [1280, 'dark']] as const) {
      await page.setViewportSize({ width, height: 720 })
      await page.emulateMedia({ colorScheme })
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      expect.soft(violations.map((v) => `${v.id} ${v.nodes[0].target}`)).toEqual([])
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    }
    await page.getByRole('button', { name: 'Empezar' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Evaluaciones' })).toBeVisible()
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Hacer mi diagnóstico' })).toBeVisible()
  })

  await test.step('la ruta espera al diagnóstico', async () => {
    const r = await page.request.post('/api/mi/practicas', { data: { desempeno: 'C1.1' }, headers: { 'X-CSRFToken': (await page.context().cookies()).find((c) => c.name === 'csrftoken')!.value } })
    expect(r.status()).toBeGreaterThanOrEqual(400)
  })

  await test.step('diagnóstico con recuperación tras recargar', async () => {
    const recibido: string[] = []
    page.on('response', async (r) => { if (r.url().includes('/api/mi/') && r.headers()['content-type']?.includes('json')) recibido.push(await r.text().catch(() => '')) })
    await page.goto('/evaluaciones')
    await rendirExamen(page, async (i) => {
      if (i === 12) {
        await expect(page.getByText(/Guardado|guardada/i).first()).toBeVisible()
        const texto = await page.getByText(/respondidas/).first().innerText()
        await page.reload()
        await expect(page.getByRole('heading', { name: 'Pregunta 14 de 40' })).toBeVisible() // la primera sin responder
        await expect(page.getByText(/respondidas/).first()).toHaveText(texto)
        await page.getByRole('button', { name: 'Anterior' }).click()
      }
      if (i === 38) expect(recibido.join('')).not.toMatch(/es_correcta|procedimiento|explicacion/)
    })
    page.removeAllListeners('response')
  })

  await test.step('ruta personalizada con motivos', async () => {
    await page.getByRole('link', { name: 'Ir a mi ruta' }).click()
    await expect(page.getByRole('main').getByText(/C[1-4]\.[1-5]/).first()).toBeVisible()
    for (const c of ['C1.1', 'C2.3', 'C3.5', 'C4.4']) await expect(page.getByRole('main').getByText(c, { exact: true }).first()).toBeAttached()
  })

  await test.step('el recorrido sale una sola vez, después del diagnóstico', async () => {
    await page.goto('/')
    const recorrido = page.getByRole('dialog')
    await expect(recorrido).toContainText('1 de 7')
    await recorrido.getByRole('button', { name: 'Empezar' }).click()
    for (let i = 2; i < 7; i++) {
      await expect(recorrido).toContainText(`${i} de 7`)
      await recorrido.getByRole('button', { name: 'Siguiente' }).click()
    }
    await recorrido.getByRole('button', { name: 'Listo' }).click()
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(recorrido).toHaveCount(0)
    await page.goto('/perfil')
    await page.getByRole('link', { name: 'Ver el recorrido de MathPro' }).click()
    await expect(recorrido).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(recorrido).toHaveCount(0)
  })

  await test.step('lección: avanza y recuerda el paso', async () => {
    await page.goto('/lecciones?desempeno=C1.1')
    await page.getByRole('main').getByRole('link').filter({ hasText: 'Fracciones y porcentajes' }).first().click()
    const siguiente = page.getByRole('button', { name: 'Siguiente', exact: true })
    await expect(siguiente).toBeDisabled()
    await page.getByRole('button', { name: 'Muéstrame cómo' }).click()
    await siguiente.click()
    await expect(page.getByRole('group', { name: /^Parte 2/ })).toBeVisible()
    await page.getByRole('button', { name: /^Entendido/ }).click()
    const paso = page.getByRole('navigation', { name: 'Partes de la lección' }).locator('[aria-current="step"]')
    await expect(paso).toContainText('En la vida diaria')
    await page.reload()
    await expect(paso).toContainText('En la vida diaria')
  })

  await test.step('práctica con pista, retroalimentación y cierre', async () => {
    await page.goto('/practicas')
    const csrf = (await page.context().cookies()).find((c) => c.name === 'csrftoken')!.value
    const p = await (await page.request.post('/api/mi/practicas', { data: { desempeno: 'C1.1' }, headers: { 'X-CSRFToken': csrf } })).json()
    await page.goto(`/practicas/${p.id}`)
    await page.getByRole('button', { name: /Pedir pista/ }).click()
    for (let i = 0; i < p.ejercicios.length; i++) {
      for (let intento = 0; intento < 3; intento++) {
        await responder(page, intento + i)
        await page.getByRole('button', { name: 'Comprobar' }).click()
        const seguir = page.getByRole('button', { name: /Siguiente ejercicio|Ver mi resultado/ })
        await expect(page.getByRole('main').getByRole('status').first()).toBeVisible()
        const pensar = page.getByRole('region', { name: '¿Qué crees que hiciste?' })
        if (await pensar.isVisible()) await pensar.getByRole('button', { name: 'Me apuré' }).click()
        if (await seguir.isVisible()) break
      }
      await page.getByRole('button', { name: /Siguiente ejercicio|Ver mi resultado/ }).click()
    }
    await expect(page.getByText(/^Por qué:/)).toBeVisible()
  })

  await test.step('errores y logros registran la práctica', async () => {
    await page.goto('/errores')
    await expect(page.getByRole('main').getByText('C1.1').first()).toBeVisible()
    await page.goto('/logros')
    await expect(page.getByRole('main')).toContainText(/Nivel \d/)
  })

  await test.step('examen final y comparación', async () => {
    await page.goto('/evaluaciones')
    await rendirExamen(page)
    await page.goto('/progreso')
    await expect(page.getByText('Examen inicial').first()).toBeVisible()
    await expect(page.getByText('Examen final').first()).toBeVisible()
    await expect(page.getByText('Diferencia').first()).toBeVisible()
  })
})
