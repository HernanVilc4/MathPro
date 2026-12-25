import { expect, test } from '@playwright/test'

import { aviso, descargar, elegir, ingresar, sesion, SECCION } from './ayuda'

test.use({ storageState: sesion('admin') })

test('importa estudiantes desde Excel e informa las filas con error', async ({ page }) => {
  await page.goto('/usuarios')
  const plantilla = await descargar(page, page.getByRole('button', { name: 'Plantilla' }))
  expect(plantilla.datos.subarray(0, 2).toString()).toBe('PK')
  await page.getByRole('button', { name: 'Importar' }).click()
  const ventana = page.getByRole('dialog')
  await elegir(ventana.getByLabel('Sección'), SECCION)
  await ventana.getByLabel('Archivo .xlsx').setInputFiles('archivos/estudiantes.xlsx')
  await ventana.getByRole('button', { name: 'Importar' }).click()
  await expect(page.getByRole('heading', { name: 'Resultado de la importación' })).toBeVisible()
  // La primera vez crea dos cuentas; al repetir la prueba las informa como duplicadas.
  await expect(page.getByRole('dialog')).toContainText(/2 cuentas creadas y 1 fila con error|0 cuentas creadas y 3 filas con error/)
  await page.getByRole('dialog').getByRole('button', { name: 'Listo' }).click()
  const excel = await descargar(page, page.getByRole('button', { name: 'Exportar' }))
  expect(excel.datos.subarray(0, 2).toString()).toBe('PK')
})

test('restablece una clave y desactiva la cuenta', async ({ page, browser }) => {
  const codigo = `e2e-doc-${Date.now()}`
  await page.goto('/usuarios')
  await page.getByRole('button', { name: 'Crear usuario' }).click()
  const ventana = page.getByRole('dialog')
  await elegir(ventana.getByLabel('Rol'), 'Docente')
  await ventana.getByLabel('Usuario o código').fill(codigo)
  await ventana.getByLabel('Nombres').fill('Docente')
  await ventana.getByLabel('Apellidos').fill('De Prueba')
  await ventana.getByRole('button', { name: 'Guardar' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Listo' }).click()
  await page.getByLabel('Buscar').first().fill(codigo)
  await page.getByRole('button', { name: 'Buscar' }).click()
  const fila = page.getByRole('row').filter({ hasText: codigo })
  await fila.getByRole('button', { name: /Restablecer la clave/ }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: /Restablecer/ }).click()
  await expect(page.getByRole('heading', { name: 'Clave temporal' })).toBeVisible()
  const clave = await page.getByRole('dialog').locator('dd').last().innerText()
  await page.getByRole('dialog').getByRole('button', { name: 'Listo' }).click()

  await fila.getByRole('button', { name: /^Editar/ }).click()
  await page.getByRole('dialog').getByLabel('Cuenta activa').uncheck()
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click()
  await expect(fila.getByText('Inactiva')).toBeVisible()
  const ajeno = await (await browser.newContext({ storageState: undefined })).newPage()
  await ingresar(ajeno, codigo, clave)
  await expect(ajeno.getByRole('alert')).toBeVisible()
})

test('gestiona secciones y protege las que tienen datos', async ({ page }) => {
  const nombre = `E2E${Date.now() % 100000}`
  await page.goto('/organizacion')
  await page.getByRole('button', { name: 'Agregar' }).last().click()
  const ventana = page.getByRole('dialog')
  await ventana.getByLabel('Grado').selectOption({ index: 1 })
  await ventana.getByLabel('Periodo').selectOption({ index: 1 })
  await ventana.getByLabel('Nombre').fill(nombre)
  await ventana.getByRole('checkbox').first().check()
  await ventana.getByRole('button', { name: 'Guardar' }).click()
  const fila = page.getByRole('row').filter({ hasText: nombre })
  await expect(fila).toBeVisible()

  await page.getByRole('button', { name: `Eliminar ${SECCION}` }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Eliminar' }).click()
  await expect(page.locator('[data-sonner-toast][data-type="error"]').first()).toBeVisible()
  await expect(page.getByRole('row').filter({ hasText: SECCION })).toBeVisible()
})

test('los parámetros se validan, se guardan y quedan en la auditoría', async ({ page }) => {
  await page.goto('/parametros')
  const campo = page.getByLabel('Porcentaje mínimo para el nivel Logrado', { exact: true })
  const original = await campo.inputValue()
  await campo.fill('10')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByText('Los umbrales deben ir de menor a mayor.').first()).toBeVisible()
  // Si una ejecución anterior se cortó aquí, el valor guardado ya es 72: hace falta uno distinto.
  await campo.fill(original === '72' ? '71' : '72')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await aviso(page, 'Parámetros guardados')
  await campo.fill(original)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByText('Todo guardado')).toBeVisible()
  await page.goto('/auditoria')
  await elegir(page.getByLabel('Área'), 'Parámetros')
  await expect(page.getByRole('row').filter({ hasText: 'Modificó' }).filter({ hasText: 'Parámetros' }).first()).toBeVisible()
  const excel = await descargar(page, page.getByRole('button', { name: 'Exportar' }))
  expect(excel.datos.subarray(0, 2).toString()).toBe('PK')
  await page.getByLabel('Desde').fill('2020-01-02')
  await page.getByLabel('Hasta').fill('2020-01-01')
  await expect(page.getByText('La fecha final debe ser igual o posterior a la inicial.')).toBeVisible()
})

test('edita la nota pedagógica de un desempeño sin cambiar su enunciado', async ({ page }) => {
  await page.goto('/desempenos')
  await page.getByRole('button', { name: 'Editar C2.3' }).click()
  const ventana = page.getByRole('dialog')
  const nota = ventana.getByLabel('Nota pedagógica')
  const texto = (await nota.inputValue()).replace(/ \(e2e\)$/, '')
  await nota.fill(`${texto} (e2e)`)
  await ventana.getByRole('button', { name: 'Guardar' }).click()
  await expect(ventana).toHaveCount(0)
  await expect(page.getByRole('main').getByText(/\(e2e\)$/)).toBeVisible()
  await expect(page.getByText('Selecciona métodos gráficos matemáticos para reducir expresiones.')).toBeVisible()
})

test('la documentación de la API se muestra con la política de seguridad activa', async ({ page }) => {
  await page.goto('/api/docs')
  await expect(page.getByRole('heading', { name: /MathPro/i }).first()).toBeVisible()
  await expect(page.locator('.opblock').first()).toBeVisible()
})
