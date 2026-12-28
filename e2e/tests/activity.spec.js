import { expect, test } from '@playwright/test'
import { api, createUser, openAs } from '../support.js'

test('historial con filtros, comprobante y resumen del mes', async ({ page }) => {
  const [user, friend] = await Promise.all([createUser({ balance: 9000 }), createUser({ firstName: 'Bruno', lastName: 'Destino' })])
  await api('/api/v1/movements/transfer', { method: 'POST', token: user.token, body: { to: friend.alias, amount: 1500, note: 'Asado' } })
  await api('/api/v1/movements/donation', { method: 'POST', token: user.token, body: { amount: 500, project: 'monte-nativo' } })
  await openAs(page, user, '/inicio')

  // En qué se fue el mes.
  await page.getByRole('link', { name: 'Ver en qué' }).click()
  const month = page.getByRole('heading', { name: 'Entró' }).locator('xpath=ancestor::section[2]')
  await expect(month.getByRole('heading', { name: 'Entró' })).toContainText('$ 9.000,00')
  await expect(month.getByRole('heading', { name: 'Salió' })).toContainText('$ 2.000,00')
  await expect(month.getByText('$ 500,00')).toBeVisible()

  // Tipo y texto; quedan en la dirección.
  const movements = page.getByRole('main').locator('a[href*="/actividad/"]')
  await expect(movements).toHaveCount(3)
  await page.getByLabel('Tipo').selectOption('Donaciones')
  await expect(movements).toHaveCount(1)
  await expect(movements).toContainText('Raíces del Monte')
  await page.getByLabel('Tipo').selectOption('Todos')
  await page.getByLabel('Buscar por nombre o concepto').fill('asado')
  await expect(page).toHaveURL(/buscar=asado/)
  await expect(movements).toHaveCount(1)
  await page.reload()
  await expect(movements).toHaveCount(1)

  await movements.click()
  await expect(page.getByRole('heading', { level: 1, name: 'Comprobante' })).toBeVisible()
  await expect(page.getByText('Bruno Destino', { exact: true })).toBeVisible()
  await expect(page.getByText('− $ 1.500,00')).toBeVisible()
  await page.getByRole('link', { name: 'Volver' }).click()

  await page.getByLabel('Buscar por nombre o concepto').fill('nada parecido')
  await page.getByRole('button', { name: 'Quitar los filtros' }).click()
  await expect(movements).toHaveCount(3)
})
