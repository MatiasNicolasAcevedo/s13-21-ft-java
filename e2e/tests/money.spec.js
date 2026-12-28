import { expect, test } from '@playwright/test'
import { balanceOf, createUser, expectDone, openAs, retypeAmount } from '../support.js'

test('cargar y retirar', async ({ page }) => {
  const user = await createUser()
  await openAs(page, user, '/inicio')

  await page.getByRole('navigation', { name: 'Operaciones' }).getByRole('link', { name: 'Cargar' }).click()
  await page.getByLabel('Importe').fill('12.500,50')
  await page.getByRole('button', { name: 'Cargar $ 12.500,50' }).click()
  await expectDone(page, 'Cargaste dinero', '$ 12.500,50')
  await page.getByRole('link', { name: 'Volver al inicio' }).click()
  await expect(page.getByRole('region', { name: 'Saldo' })).toContainText('$ 12.500,50')

  await page.getByRole('navigation', { name: 'Operaciones' }).getByRole('link', { name: 'Retirar' }).click()
  await page.getByLabel('Importe').fill('20000')
  await page.getByRole('button', { name: /^Retirar/ }).click()
  await expect(page.getByText('Tu saldo no alcanza: tenés $ 12.500,50.')).toBeVisible()
  await retypeAmount(page, '2500,50')
  await page.getByRole('button', { name: 'Retirar $ 2.500,50' }).click()
  await expectDone(page, 'Retiraste dinero', '$ 2.500,50')
  expect(await balanceOf(user)).toBe(10000)
})

test('volver al importe con el teclado y escribir otro lo reemplaza', async ({ page }) => {
  const user = await createUser()
  await openAs(page, user, '/cargar')

  await page.getByLabel('Importe').focus()
  await page.keyboard.type('1000')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Importe')).toHaveValue('1.000')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.type('500')
  await page.keyboard.press('Enter')

  await expectDone(page, 'Cargaste dinero', '$ 500,00')
  expect(await balanceOf(user)).toBe(500)
})

test('transferir: se ve a quién antes de confirmar y le llega', async ({ page, browser }) => {
  const [sender, receiver] = await Promise.all([createUser({ balance: 5000 }), createUser({ firstName: 'Bruno', lastName: 'Destino' })])
  await openAs(page, sender, '/transferir')

  await page.getByLabel('Alias, CVU o número de cuenta').fill('no.existe.eco')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Alias, CVU o número de cuenta').fill(receiver.alias)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Importe').fill('1200')
  await page.getByLabel('Concepto (opcional)').fill('Entradas')
  await page.getByRole('button', { name: 'Continuar' }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Revisá y confirmá' })).toBeVisible()
  await expect(page.getByText('Bruno Destino')).toBeVisible()
  expect(await balanceOf(sender)).toBe(5000)
  await page.getByRole('button', { name: 'Transferir $ 1.200,00' }).dblclick()
  await expectDone(page, 'Transferiste', '$ 1.200,00')
  expect(await balanceOf(sender)).toBe(3800)

  const other = await browser.newPage()
  await openAs(other, receiver, '/inicio')
  await expect(other.getByRole('region', { name: 'Saldo' })).toContainText('$ 1.200,00')
  await other.getByRole('link', { name: /Vera Prueba/ }).click()
  await expect(other.getByRole('heading', { level: 1, name: 'Comprobante' })).toBeVisible()
  await expect(other.getByText('Entradas')).toBeVisible()
  await other.close()
})

test('si se corta la respuesta, reintentar después de recargar no mueve el dinero dos veces', async ({ page }) => {
  const [sender, receiver] = await Promise.all([createUser({ balance: 1000 }), createUser()])
  await openAs(page, sender, '/transferir')
  await page.getByLabel('Alias, CVU o número de cuenta').fill(receiver.alias)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Importe').fill('800')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.route('**/movements/transfer', async (route) => {
    await route.fetch()
    await route.abort()
  }, { times: 1 })

  await page.getByRole('button', { name: 'Transferir $ 800,00' }).click()
  await expect(page.getByRole('alert')).toContainText('No pudimos conectarnos')
  await page.reload()
  await page.getByRole('button', { name: 'Transferir $ 800,00' }).click()

  await expectDone(page, 'Transferiste', '$ 800,00')
  expect(await balanceOf(sender)).toBe(200)
  expect(await balanceOf(receiver)).toBe(800)
})
