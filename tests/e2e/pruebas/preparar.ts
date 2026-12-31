import { expect, test } from '@playwright/test'

import { ROLES, ingresar, sesion } from './ayuda'

for (const rol of ROLES) {
  test(`ingresa como ${rol}`, async ({ page }) => {
    await ingresar(page, `${rol}.demo`)
    await expect(page.getByRole('navigation').first()).toBeVisible()
    if (rol === 'docente') await page.getByRole('button', { name: 'Saltar' }).click() // recorrido del primer ingreso
    await page.context().storageState({ path: sesion(rol) })
  })
}
