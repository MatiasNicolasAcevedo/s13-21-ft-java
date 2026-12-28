import { expect, test } from '@playwright/test'
import { createUser, newUsername, openAs, PASSWORD } from '../support.js'

test('crear una cuenta, salir y volver a entrar', async ({ page, isMobile }) => {
  const username = newUsername()
  await page.goto('/')
  await page.getByRole('link', { name: 'Crear una cuenta' }).first().click()
  await page.getByLabel('Usuario').fill(username)
  await page.getByLabel('Correo electrónico').fill(`${username}@example.com`)
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByRole('heading', { level: 1, name: `Hola, ${username}` })).toBeVisible()
  await expect(page.getByText('Tu cuenta está lista')).toBeVisible()

  if (isMobile) await page.getByRole('link', { name: 'Más' }).click()
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(page).toHaveURL(/\/ingresar$/)
  await page.goto('/inicio')
  await expect(page).toHaveURL(/\/ingresar$/)

  await page.getByLabel('Usuario').fill(username)
  await page.getByLabel('Contraseña', { exact: true }).fill('OtraClave1!')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Contraseña', { exact: true }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: `Hola, ${username}` })).toBeVisible()
})

test('entrar con la cuenta de demo desde la portada', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Probar con la cuenta de demo' }).first().click()

  await expect(page.getByRole('heading', { level: 1, name: 'Hola, Sofía' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Saldo' })).toContainText('$')
})

test('completar los datos personales', async ({ page }) => {
  await openAs(page, await createUser(), '/perfil')

  await page.getByLabel('Nombre').fill('Lucía')
  await page.getByRole('button', { name: 'Guardar datos' }).click()
  await expect(page.getByText('Guardamos tus datos.')).toBeVisible()

  await page.goto('/inicio')
  await expect(page.getByRole('heading', { level: 1, name: 'Hola, Lucía' })).toBeVisible()
})
