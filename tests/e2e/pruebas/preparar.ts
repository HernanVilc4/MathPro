import { expect, test } from '@playwright/test'

import { ROLES, ingresar, saltarRecorrido, sesion } from './ayuda'

for (const rol of ROLES) {
  test(`ingresa como ${rol}`, async ({ page }) => {
    await ingresar(page, `${rol}.demo`)
    await expect(page.getByRole('navigation').first()).toBeVisible()
    if (rol !== 'admin') await saltarRecorrido(page)
    await page.context().storageState({ path: sesion(rol) })
  })
}
