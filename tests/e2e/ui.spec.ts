import { expect, test } from '@playwright/test'

test('Inter Variable está cargada y se aplica a la interfaz y la tabla', async ({ page }) => {
  await page.goto('/ti')
  await expect(page.locator('#tabla-horario table')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)

  const fuentes = await page.evaluate(() => ({
    interCargada: document.fonts.check('16px "Inter Variable"'),
    body: getComputedStyle(document.body).fontFamily,
    boton: getComputedStyle(document.querySelector('button')!).fontFamily,
    tabla: getComputedStyle(document.querySelector('#tabla-horario table')!).fontFamily,
  }))

  expect(fuentes.interCargada).toBe(true)
  for (const familia of [fuentes.body, fuentes.boton, fuentes.tabla]) {
    expect(familia).toContain('Inter Variable')
    expect(familia).not.toContain('Arial')
  }
})

test('la grilla usa HeroUI Table y conserva sus celdas interactivas', async ({ page }) => {
  await page.goto('/ti')
  const tabla = page.locator('#tabla-horario table')
  await expect(tabla).toHaveAttribute('aria-label', 'Horario semanal')
  await expect(page.locator('.horario-table')).toHaveClass(/table-root/)
  await expect(page.getByRole('columnheader', { name: /^(Lunes|Lun)$/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Agregar nota' }).first()).toBeVisible()
})
