import { expect, test } from '@playwright/test'

async function abrirCompartir(page: import('@playwright/test').Page) {
  await page.goto('/ti')
  const boton = page.getByRole('button', { name: /Compartir Horario/i }).first()
  await expect(boton).toBeEnabled()
  await boton.click()
  await expect(page.locator('img[alt="Previsualización del horario"]')).toBeVisible()
}

test('descarga el horario como PNG y XLSX', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await abrirCompartir(page)

  const pngPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar', exact: true }).click()
  const png = await pngPromise
  expect(png.suggestedFilename()).toBe('horario-1.png')
  expect(await png.failure()).toBeNull()

  const xlsxPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Excel', exact: true }).click()
  const xlsx = await xlsxPromise
  expect(xlsx.suggestedFilename()).toBe('horario-1.xlsx')
  expect(await xlsx.failure()).toBeNull()
  expect(errors).toEqual([])
})

test('reutiliza la misma imagen si el horario no cambia', async ({ page }) => {
  await page.goto('/ti')
  const boton = page.getByRole('button', { name: /Compartir Horario/i }).first()
  await expect(boton).toBeEnabled()
  const imagen = page.locator('img[alt="Previsualización del horario"]')
  await boton.click()
  await expect(imagen).toBeVisible()
  const primeraUrl = await imagen.getAttribute('src')
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
  await boton.click()
  await expect(imagen).toBeVisible()

  expect(await imagen.getAttribute('src')).toBe(primeraUrl)
})

test('cambiar de horario genera una imagen distinta', async ({ page }) => {
  await page.goto('/ti')
  const boton = page.getByRole('button', { name: /Compartir Horario/i }).first()
  await expect(boton).toBeEnabled()
  const imagen = page.locator('img[alt="Previsualización del horario"]')

  await boton.click()
  await expect(imagen).toBeVisible()
  const primeraUrl = await imagen.getAttribute('src')
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click()

  await page.getByRole('tab', { name: '2', exact: true }).click()
  await boton.click()
  await expect(imagen).toBeVisible()
  expect(await imagen.getAttribute('src')).not.toBe(primeraUrl)
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click()

  await page.getByRole('tab', { name: '1', exact: true }).click()
  await boton.click()
  await expect(imagen).toBeVisible()
  expect(await imagen.getAttribute('src')).toBe(primeraUrl)
})

test('personalizar solo es accesible tras hidratar y se cierra correctamente', async ({ page }) => {
  await page.goto('/ti')
  const boton = page.getByRole('button', { name: 'Personalizar', exact: true }).first()
  await expect(boton).toBeEnabled()
  await expect(page.locator('.config-drawer-panel')).toHaveJSProperty('inert', true)
  await boton.click()
  await expect(page.locator('.config-drawer-panel')).toHaveAttribute('data-open', 'true')
  await expect(page.locator('.config-drawer-panel')).not.toHaveJSProperty('inert', true)
  await expect(page.getByText('Personalización del Horario', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar', exact: true }).first().click()
  await expect(page.locator('.config-drawer-panel')).toHaveJSProperty('inert', true)
})
