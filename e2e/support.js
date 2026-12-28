import { randomBytes } from 'node:crypto'
import { expect } from '@playwright/test'

const API = 'http://localhost:8080'
export const PASSWORD = 'Demo1234!'

/** Un pedido directo a la API, para preparar datos o comprobar el saldo sin pasar por la pantalla. */
export const api = async (path, { method = 'GET', body, token } = {}) => {
  const response = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': randomBytes(16).toString('hex'),
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body)
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`${method} ${path} → ${response.status} ${text}`)
  return text ? JSON.parse(text) : null
}

export const newUsername = () => `e2e-${randomBytes(5).toString('hex')}`

/** Crea una persona nueva por la API: `{ username, name, alias, token }`. Cada test usa las suyas. */
export const createUser = async ({ balance = 0, firstName = 'Vera', lastName = 'Prueba' } = {}) => {
  const username = newUsername()
  const { token } = await api('/auth/register', { method: 'POST', body: { username, password: PASSWORD, email: `${username}@example.com` } })
  const noIdentidad = String(parseInt(randomBytes(6).toString('hex'), 16)).padStart(8, '1').slice(0, 15)
  await api('/api/v1/me', {
    method: 'PUT',
    token,
    body: { firstName, lastName, noIdentidad, birthday: '1990-05-20', phone: '1155550100', country: 'Argentina' }
  })
  if (balance) await api('/api/v1/movements/top-up', { method: 'POST', token, body: { amount: balance, entity: 'Banco del Puerto' } })
  const { alias } = await api('/api/v1/me', { token })
  return { username, name: `${firstName} ${lastName}`, alias, token }
}

export const balanceOf = async ({ token }) => (await api('/api/v1/me', { token })).account.balance

/** Abre `path` con la sesión de `user` ya iniciada. */
export const openAs = async (page, user, path) => {
  await page.addInitScript((token) => window.localStorage.setItem('ecopay-token', token), user.token)
  await page.goto(path)
}

/** Llega a la pantalla del comprobante de una operación recién hecha. */
export const expectDone = async (page, text, amount) => {
  await expect(page.getByRole('heading', { level: 1, name: 'Listo' })).toBeVisible()
  await expect(page.getByText(text, { exact: true })).toBeVisible()
  await expect(page.getByText(amount, { exact: true })).toBeVisible()
}

/** Reemplaza un importe ya escrito. `fill` no sirve: al enfocar, el campo saca los puntos de miles y la selección se pierde. */
export const retypeAmount = async (page, amount) => {
  await page.getByLabel('Importe').click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.type(amount)
}
