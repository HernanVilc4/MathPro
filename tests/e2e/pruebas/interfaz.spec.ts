import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { ingresar, saltarRecorrido, sesion, type Rol } from './ayuda'

const RUTAS: Record<Rol, string[]> = {
  estudiante: ['/', '/ruta', '/competencias', '/lecciones', '/practicas', '/laboratorio', '/laboratorio/fracciones', '/juego', '/errores', '/evaluaciones', '/clase', '/notas', '/logros', '/progreso', '/perfil'],
  docente: ['/', '/estudiantes', '/estudiantes/primero', '/alertas', '/actividades', '/actividades/grupos', '/clases', '/evaluaciones', '/evaluaciones/crear', '/evaluaciones/nueva', '/preguntas', '/preguntas/nueva', '/contenidos', '/investigacion'],
  admin: ['/usuarios', '/organizacion', '/desempenos', '/parametros', '/auditoria'],
}

for (const [rol, rutas] of Object.entries(RUTAS) as [Rol, string[]][]) {
  for (const tema of ['light', 'dark'] as const) {
    test.describe(`${rol} (${tema === 'light' ? 'claro' : 'oscuro'})`, () => {
      test.use({ storageState: sesion(rol), colorScheme: tema })
      test('sin barreras WCAG A/AA, sin desbordes y sin errores en consola', async ({ page }) => {
        test.setTimeout(180_000)
        const errores: string[] = []
        page.on('console', (m) => m.type() === 'error' && errores.push(m.text()))
        page.on('pageerror', (e) => errores.push(e.message))
        for (const ruta of rutas) {
          if (ruta.endsWith('/primero')) {
            await page.getByRole('main').getByRole('row').getByRole('link').first().click()
            await expect(page).toHaveURL(/estudiantes\/\d+/)
          } else await page.goto(ruta)
          await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible()
          await page.waitForLoadState('networkidle')
          const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
          expect.soft(violations.map((v) => `${ruta}: ${v.id} ${v.nodes[0].target}`)).toEqual([])
          expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${ruta} desborda`).toBeLessThanOrEqual(0)
        }
        expect(errores).toEqual([])
      })
    })
  }
}

test('se puede ingresar y navegar solo con el teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'solo con teclado físico')
  await page.goto('/')
  await expect(page.getByLabel('Usuario o código')).toBeFocused()
  await page.keyboard.type('docente.demo')
  await page.keyboard.press('Tab')
  await page.keyboard.type(process.env.DEMO_CLAVE ?? 'MathPro-Demo-2026')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: /^Hola/ }), 'recorrido del primer ingreso').toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('navigation').first()).toBeVisible()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Ir al contenido' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})

test('el menú del celular llega a todas las secciones', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo en celular')
  await ingresar(page, 'demo21')
  await saltarRecorrido(page)
  await page.getByRole('button', { name: 'Más' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Laboratorio' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Laboratorio/ })).toBeVisible()
  await page.getByRole('button', { name: 'Más' }).click()
  await page.getByRole('button', { name: 'Instalar en mi celular' }).click()
  await expect(page.getByText('Agregar a inicio')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').getByRole('link', { name: 'Ruta' }).click()
  await page.getByRole('navigation', { name: 'Ver mi avance' }).getByRole('link', { name: 'Mi progreso' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Mi progreso' })).toBeVisible()
})
