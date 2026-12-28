import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectDone } from '../support.js'

// Cada prueba arranca con un navegador limpio. Nada tiene que salir del sitio ni fallar.
test.beforeEach(async ({ page, baseURL }) => {
  const { origin } = new URL(baseURL)
  page.problems = []
  page.on('request', (request) => !request.url().startsWith(origin) && !request.url().startsWith('data:') && page.problems.push(request.url()))
  // Una dirección con código responde 404.html, como en GitHub Pages: el navegador lo anota en la consola.
  page.on('console', (message) => message.type() === 'error' && !message.text().includes('404') && page.problems.push(message.text()))
  await page.goto('./')
  await page.getByRole('button', { name: 'Probar con la cuenta de demo' }).first().click()
  await expect(page.getByRole('heading', { level: 1, name: 'Hola, Sofía' })).toBeVisible()
})
test.afterEach(async ({ page }) => {
  expect(page.problems).toEqual([])
  // Varias demos comparten dirección, y con ella el almacenamiento del navegador. El scroll se guarda al salir de la página.
  await page.goto('./ayuda')
  const keys = await page.evaluate(() => [...Object.keys(window.localStorage), ...Object.keys(window.sessionStorage)])
  expect(keys.length).toBeGreaterThan(0)
  expect(keys.filter((key) => !key.startsWith('ecopay-'))).toEqual([])
})

test('cargar, retirar, transferir y verlo en la actividad', async ({ page }) => {
  await page.goto('./cargar')
  await page.getByLabel('Importe').fill('1000')
  await page.getByRole('button', { name: 'Cargar $ 1.000,00' }).click()
  await expectDone(page, 'Cargaste dinero', '$ 1.000,00')
  await page.goto('./retirar')
  await page.getByLabel('Importe').fill('500')
  await page.getByRole('button', { name: 'Retirar $ 500,00' }).click()
  await expectDone(page, 'Retiraste dinero', '$ 500,00')

  await page.goto('./transferir')
  await page.getByLabel('Alias, CVU o número de cuenta').fill('tomas.rivas.eco')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Importe').fill('1234,50')
  await page.getByLabel('Concepto (opcional)').fill('Entradas de teatro')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Transferir $ 1.234,50' }).click()
  await expectDone(page, 'Transferiste', '$ 1.234,50')
  await page.reload()
  await expect(page.getByText('Entradas de teatro')).toBeVisible()

  await page.goto('./actividad')
  await expect(page.getByRole('heading', { name: 'Salió' })).toBeVisible()
  await page.getByLabel('Buscar por nombre o concepto').fill('teatro')
  await expect(page.getByRole('main').locator('a[href*="/actividad/"]')).toHaveCount(1)
})

test('donar, usar la tarjeta y cobrar: alguien paga solo', async ({ page }) => {
  await page.goto('./donar/escuela-solar')
  await page.getByLabel('Importe').fill('2400')
  await page.getByRole('button', { name: 'Donar $ 2.400,00' }).click()
  await expectDone(page, 'Donaste', '$ 2.400,00')
  await page.getByRole('link', { name: 'Ver mi impacto' }).click()
  await expect(page.getByRole('region', { name: 'Tu impacto' })).toContainText('a 4 proyectos')

  await page.goto('./tarjeta')
  await page.getByRole('button', { name: 'Pausar tarjeta' }).click()
  await expect(page.getByText(/está pausada/)).toBeVisible()

  await page.goto('./cobrar')
  await page.getByLabel('Importe').fill('8500')
  await page.getByRole('button', { name: 'Generar QR' }).click()
  await expect(page.getByText('Esperando el pago')).toBeVisible()
  await expect(page.getByText('Te pagaron')).toBeVisible({ timeout: 20_000 })
})

test('pagar un QR generado en otro dispositivo', async ({ page, browser, baseURL }) => {
  await page.goto('./cobrar')
  await page.getByLabel('Importe').fill('8500')
  await page.getByRole('button', { name: 'Generar QR' }).click()
  await expect(page.getByText('Esperando el pago')).toBeVisible()

  const phone = await (await browser.newContext({ baseURL })).newPage()
  await phone.goto(page.url())
  await phone.goto(page.url().replace('/cobrar/', '/pagar/'))
  await phone.getByRole('button', { name: 'Probar con la cuenta de demo' }).click()
  await phone.getByRole('button', { name: 'Pagar $ 8.500,00' }).click()
  await expectDone(phone, 'Pagaste', '$ 8.500,00')
  await phone.context().close()

  await page.goto('./pagar')
  await page.getByRole('button', { name: 'Abrir un cobro de ejemplo' }).click()
  await expect(page.getByRole('button', { name: 'Pagar $ 21.900,00' })).toBeVisible()
})

test('empezar de nuevo, y el aviso no rompe ninguna pantalla', async ({ page }) => {
  for (const path of ['inicio', 'pagar', 'cobrar', 'transferir']) {
    await page.goto(`./${path}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.filter(({ impact }) => ['serious', 'critical'].includes(impact)).map(({ id }) => id), path).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0)
  }
  await page.getByRole('button', { name: 'Empezar de nuevo' }).click()
  await expect(page.getByRole('link', { name: 'Crear una cuenta' }).first()).toBeVisible()
})
