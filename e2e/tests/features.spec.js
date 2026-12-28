import { expect, test } from '@playwright/test'
import { balanceOf, createUser, expectDone, openAs } from '../support.js'

test('donar suma al impacto y queda en el historial', async ({ page }) => {
  await openAs(page, await createUser({ balance: 10000 }), '/donar')
  await expect(page.getByText('Con tu primera donación aparece la primera sierra.')).toBeVisible()

  await page.getByRole('link', { name: 'Donar a Raíces del Monte' }).click()
  await page.getByLabel('Importe').fill('3000')
  await expect(page.getByText(/^Equivale a/)).toBeVisible()
  await page.getByRole('button', { name: 'Donar $ 3.000,00' }).click()
  await expectDone(page, 'Donaste', '$ 3.000,00')

  await page.getByRole('link', { name: 'Ver mi impacto' }).click()
  const impact = page.getByRole('region', { name: 'Tu impacto' })
  await expect(impact).toContainText('$ 3.000,00')
  await expect(impact).toContainText('Una donación a un proyecto.')
  await page.goto('/actividad?tipo=donaciones')
  await expect(page.getByRole('link', { name: /Raíces del Monte/ })).toBeVisible()
})

test('pedir la tarjeta, ver sus datos y pausarla', async ({ page }) => {
  await openAs(page, await createUser(), '/tarjeta')
  await page.getByRole('button', { name: 'Pedir mi tarjeta' }).click()
  const card = page.getByRole('region', { name: 'Tu tarjeta' })
  await expect(card).toContainText('Vera Prueba')
  await expect(card).toContainText(/•••• •••• •••• \d{4}/)

  await page.getByRole('button', { name: 'Ver datos' }).click()
  await expect(card).toContainText(/\d{4} \d{4} \d{4} \d{4}/)
  await page.getByRole('button', { name: 'Ocultar datos' }).click()
  await expect(card).toContainText('••••')

  await page.getByRole('button', { name: 'Pausar tarjeta' }).click()
  await expect(card).toContainText('Pausada')
  await page.goto('/inicio')
  await expect(page.getByText(/Terminada en/)).toContainText('Pausada')
  await page.goto('/tarjeta')
  await page.getByRole('button', { name: 'Reactivar tarjeta' }).click()
  await expect(card).toContainText('Activa')
})

test('cobrar con QR: la otra persona entra desde el enlace, paga, y quien cobra se entera', async ({ page, browser }) => {
  const [seller, buyer] = await Promise.all([createUser({ firstName: 'Berta', lastName: 'Huerta' }), createUser({ balance: 900 })])
  await openAs(page, seller, '/cobrar')
  await page.getByLabel('Importe').fill('600')
  await page.getByLabel('Concepto (opcional)').fill('Verduras')
  await page.getByRole('button', { name: 'Generar QR' }).click()
  await expect(page.getByRole('img', { name: 'Código QR para pagar $ 600,00' })).toBeVisible()
  const code = page.url().split('/').at(-1)

  const other = await browser.newPage()
  await other.goto(`/pagar/${code}`)
  await other.getByLabel('Usuario').fill(buyer.username)
  await other.getByLabel('Contraseña', { exact: true }).fill('Demo1234!')
  await other.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(other.getByText('Berta Huerta')).toBeVisible()
  await expect(other.getByText('Verduras')).toBeVisible()

  // Se corta la respuesta y el saldo que queda no alcanza: igual se puede reintentar.
  await other.route('**/pay', async (route) => {
    await route.fetch()
    await route.abort()
  }, { times: 1 })
  await other.getByRole('button', { name: 'Pagar $ 600,00' }).click()
  await expect(other.getByRole('alert')).toContainText('No pudimos conectarnos')
  await other.getByRole('button', { name: 'Pagar $ 600,00' }).click()
  await expectDone(other, 'Pagaste', '$ 600,00')
  expect(await balanceOf(buyer)).toBe(300)

  await expect(page.getByText('Te pagaron')).toBeVisible()
  expect(await balanceOf(seller)).toBe(600)
  await other.goto(`/pagar/${code}`)
  await expect(other.getByText('Este cobro ya se pagó')).toBeVisible()
  await expect(other.getByRole('button', { name: /^Pagar/ })).toHaveCount(0)
  await other.close()
})
