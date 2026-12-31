import { expect, type Browser, type Locator, type Page } from '@playwright/test'

export const CLAVE = process.env.DEMO_CLAVE ?? 'MathPro-Demo-2026'
export const ROLES = ['admin', 'docente', 'estudiante'] as const
export type Rol = (typeof ROLES)[number]
export const sesion = (rol: Rol) => `.auth/${rol}.json`
export const SECCION = '2.º de secundaria B'

export async function ingresar(page: Page, usuario: string, clave = CLAVE) {
  await page.goto('/')
  await page.getByLabel('Usuario o código').fill(usuario)
  await page.getByLabel('Contraseña', { exact: true }).fill(clave)
  await page.getByRole('button', { name: 'Ingresar' }).click()
}

/** Cierra el recorrido del primer ingreso, que tapa la pantalla. */
export const saltarRecorrido = (page: Page) => page.getByRole('button', { name: 'Saltar' }).click()

export async function como(browser: Browser, rol: Rol) {
  const contexto = await browser.newContext({ storageState: sesion(rol) })
  return contexto.newPage()
}

/** Elige una opción por el comienzo de su texto. */
export async function elegir(campo: Locator, texto: string) {
  const valor = await campo.locator('option').filter({ hasText: texto }).first().getAttribute('value')
  await campo.selectOption(valor!)
}

export async function descargar(page: Page, boton: Locator) {
  const [archivo] = await Promise.all([page.waitForEvent('download'), boton.click()])
  const trozos: Buffer[] = []
  for await (const t of await archivo.createReadStream()) trozos.push(t as Buffer)
  return { nombre: archivo.suggestedFilename(), datos: Buffer.concat(trozos) }
}

export async function aviso(page: Page, texto: string | RegExp) {
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: texto }).first()).toBeVisible()
}

/** Responde la pregunta visible sin saber la solución: el navegador no la recibe. */
export async function responder(page: Page, i: number) {
  const opciones = page.getByRole('main').getByRole('radio')
  const texto = page.getByRole('main').getByRole('textbox')
  await expect(opciones.first().or(texto)).toBeVisible()
  if (await opciones.count()) await opciones.nth(i % (await opciones.count())).check({ force: true })
  else await texto.fill(String(i + 1))
}

export async function rendirExamen(page: Page, alPaso?: (i: number) => Promise<void>) {
  await page.getByRole('button', { name: /^Empezar/ }).first().click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Empezar ahora' }).click()
  for (let i = 0; i < 40; i++) {
    await expect(page.getByRole('heading', { name: `Pregunta ${i + 1} de 40` })).toBeVisible()
    await responder(page, i)
    await alPaso?.(i)
    if (i < 39) await page.getByRole('button', { name: 'Siguiente' }).click()
  }
  await page.getByRole('button', { name: 'Entregar' }).first().click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Entregar' }).click()
  await expect(page.getByText('correctas', { exact: true })).toBeVisible({ timeout: 30_000 })
}
