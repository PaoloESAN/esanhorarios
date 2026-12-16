import { expect, test } from '@playwright/test'

const slugs = [
  'adm_finanzas',
  'adm_marketing',
  'adm_negocios',
  'administracion',
  'ambiental',
  'ciencia_datos',
  'comunicacion_mkt',
  'contabilidad',
  'derecho',
  'derecho_corporativo',
  'economia',
  'economia_finanzas',
  'economia_pura',
  'ia',
  'industrial',
  'psicologia',
  'software',
  'ti',
]

const paths = ['/', '/internacional', '/internacional/malla', ...slugs.flatMap((slug) => [`/${slug}`, `/${slug}/malla`])]

test('las 39 URLs públicas responden con HTML y sus metadatos', async ({ request }) => {
  expect(paths).toHaveLength(39)

  for (const path of paths) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    expect(response.headers()['content-type']).toContain('text/html')
    const html = await response.text()
    expect(html, path).toContain('<html lang="es"')
    expect(html, path).toContain('<title>')
    expect(html, path).not.toContain('Application error')
  }
})

test('las carreras inexistentes devuelven un 404 real', async ({ request }) => {
  for (const path of ['/carrera-inexistente', '/carrera-inexistente/malla']) {
    const response = await request.get(path)
    expect(response.status()).toBe(404)
    expect(await response.text()).toContain('Página no encontrada')
  }
})

test('conserva metadatos dinámicos de horario y malla', async ({ request }) => {
  const horario = await (await request.get('/ti')).text()
  expect(horario).toContain('Horarios - Ingeniería de TI')
  expect(horario).toContain('Creador de horarios para Ingeniería de TI')

  const malla = await (await request.get('/ti/malla')).text()
  expect(malla).toContain('Malla Curricular - Ingeniería de TI')
  expect(malla).toContain('Malla curricular interactiva y prerrequisitos para Ingeniería de TI')
})

test('navega del landing al horario y de ahí a la malla sin recargar', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().includes('/_vercel/')) {
      errors.push(`${response.status()} ${response.url()}`)
    }
  })

  await page.goto('/')
  const botonIngenieria = page.getByRole('button', { name: 'Ingeniería', exact: true })
  await expect(botonIngenieria).toBeEnabled()
  await botonIngenieria.click()
  await page.getByRole('link', { name: 'Ing. de TI' }).click()
  await expect(page).toHaveURL(/\/ti$/)
  await expect(page.locator('#tabla-horario')).toBeVisible()

  await page.getByRole('link', { name: /Malla Curricular/ }).first().click()
  await expect(page).toHaveURL(/\/ti\/malla$/)
  await expect(page.getByRole('heading', { name: /Malla Curricular - Ingeniería de TI/ })).toBeVisible()

  await page.getByRole('link', { name: 'Volver a Horarios' }).click()
  await expect(page).toHaveURL(/\/ti$/)
  await expect(page.locator('#tabla-horario')).toBeVisible()
  expect(errors).toEqual([])
})

test('acepta el parámetro from de internacional y conserva el progreso de malla', async ({ page }) => {
  await page.goto('/internacional?from=ti')
  await expect(page).toHaveURL(/\/internacional\?from=ti$/)
  await expect(page.locator('#tabla-horario')).toBeVisible()

  await page.goto('/ti/malla')
  const primerCurso = page.getByRole('button', { name: 'Fundamentos de Programación, Primer Ciclo' })
  await expect(primerCurso).toBeVisible()
  await expect(primerCurso).toHaveAttribute('aria-disabled', 'false')
  await primerCurso.click()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('malla_aprobados_ti')))
    .toContain('fundamentos de programacion')
  await page.reload()
  await expect(page.locator('text=completado').first()).toBeVisible()
  const progreso = await page.evaluate(() => localStorage.getItem('malla_aprobados_ti'))
  expect(progreso).toContain('fundamentos de programacion')
})

test('la malla internacional enlazada desde el horario existe', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('esan_excel_data_internacional', JSON.stringify({
      nombreArchivo: 'electivos.xlsx',
      horariosBase: {},
    }))
  })
  await page.goto('/internacional')
  await page.getByRole('link', { name: /Malla Curricular/ }).first().click()
  await expect(page).toHaveURL(/\/internacional\/malla$/)
  await expect(page.getByRole('heading', { name: /Malla Curricular - Electivos Internacionales/ })).toBeVisible()
})

test('el service worker y el favicon se publican en las rutas originales', async ({ request }) => {
  const sw = await request.get('/sw.js')
  expect(sw.status()).toBe(200)
  expect(await sw.text()).toContain("addEventListener('push'")

  const favicon = await request.get('/favicon.ico')
  expect(favicon.status()).toBe(200)
  expect(Number(favicon.headers()['content-length'])).toBeGreaterThan(0)
})
