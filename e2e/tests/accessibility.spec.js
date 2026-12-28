import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { api, createUser, openAs, retypeAmount } from '../support.js'

/** Sin fallas serias ni críticas, y sin desborde horizontal. */
const check = async (page, name) => {
  // Con la animación a medias, axe mide colores intermedios.
  await page.evaluate(() => Promise.all(document.getAnimations().map(({ finished }) => finished.catch(() => {}))))
  const { violations } = await new AxeBuilder({ page }).analyze()
  const problems = violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`)
  expect.soft(problems, name).toEqual([])
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect.soft(overflow, `${name}: desborde horizontal`).toBeLessThanOrEqual(0)
}

test('pantallas sin sesión', async ({ page }) => {
  for (const [path, title] of [['/', /billetera/], ['/ingresar', /./], ['/registro', 'Creá tu cuenta'], ['/no-existe', /./]]) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await check(page, path)
  }

  await page.goto('/registro')
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Elegí un nombre de usuario.')).toBeVisible()
  await check(page, 'registro con errores')
})

test('pantallas con sesión', async ({ page }) => {
  test.slow()
  // Por ejemplo, algo que la política de seguridad de nginx no deja cargar.
  const errors = []
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text().slice(0, 200)))
  const [user, friend] = await Promise.all([
    createUser({ balance: 9_876_543.21, firstName: 'Maximiliana', lastName: 'Fernández Quiroga' }),
    createUser({ firstName: 'Bruno', lastName: 'Destino' })
  ])
  const post = (path, body, { token } = user) => api(path, { method: 'POST', token, body })
  const { receipt } = await post('/api/v1/movements/transfer', { to: friend.alias, amount: 1500, note: 'Asado' })
  await post('/api/v1/movements/donation', { amount: 5000, project: 'monte-nativo' })
  await post('/api/v1/card')
  const { code: mine } = await post('/api/v1/payment-requests', { amount: 600, note: 'Verduras' })
  const { code: theirs } = await post('/api/v1/payment-requests', { amount: 600, note: 'Verduras' }, friend)

  // Qué esperar en cada una, para no medir la carga.
  const screens = [
    ['/inicio', page.getByText('Donaste a proyectos ambientales')],
    ['/actividad', page.getByText('Entró')],
    [`/actividad/${receipt}`, page.getByText('Asado')],
    ['/transferir', page.getByText('Recientes')],
    ['/cargar', page.getByLabel('Importe')],
    ['/retirar', page.getByLabel('Importe')],
    ['/donar', page.getByRole('heading', { name: 'Raíces del Monte' })],
    ['/donar/monte-nativo', page.getByLabel('Importe')],
    ['/tarjeta', page.getByRole('region', { name: 'Tu tarjeta' })],
    ['/cobrar', page.getByLabel('Importe')],
    [`/cobrar/${mine}`, page.getByText('Esperando el pago')],
    ['/pagar', page.getByLabel('Enlace o código')],
    [`/pagar/${theirs}`, page.getByRole('button', { name: /^Pagar/ })],
    ['/cuenta', page.getByText(user.alias)],
    ['/perfil', page.getByLabel('Apellido')],
    ['/ayuda', page.locator('summary').first()],
    ['/mas', page.getByRole('heading', { level: 1 })]
  ]
  for (const [path, ready] of screens) {
    await openAs(page, user, path)
    await expect(ready.first()).toBeVisible()
    await check(page, path)
  }
  expect(errors).toEqual([])
})

test('los pasos de una transferencia y una tarjeta pausada', async ({ page }) => {
  const [user, friend] = await Promise.all([createUser({ balance: 5000 }), createUser()])
  await api('/api/v1/card', { method: 'POST', token: user.token })
  await openAs(page, user, '/transferir')
  await page.getByLabel('Alias, CVU o número de cuenta').fill(friend.alias)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Importe').fill('9000')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByText(/Tu saldo no alcanza/)).toBeVisible()
  await check(page, 'importe con error')
  await retypeAmount(page, '900')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Revisá y confirmá' })).toBeVisible()
  await check(page, 'confirmar')
  await page.getByRole('button', { name: /^Transferir/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Listo' })).toBeVisible()
  await check(page, 'listo')

  await page.goto('/tarjeta')
  await page.getByRole('button', { name: 'Pausar tarjeta' }).click()
  await expect(page.getByText(/está pausada/)).toBeVisible()
  await check(page, 'tarjeta pausada')
})

test('la barra inferior no tapa el elemento con foco', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'La barra inferior es del celular')
  const user = await createUser({ balance: 1000 })
  for (const path of ['/perfil', '/donar', '/inicio']) {
    await openAs(page, user, path)
    await expect(page.getByRole('main').locator('a, button, input').last()).toBeVisible()
    const total = await page.getByRole('main').locator('a:visible, button:visible, input:visible, select:visible').count()
    await page.getByRole('main').focus()
    for (let i = 0; i < total; i++) {
      await page.keyboard.press('Tab')
      const hidden = await page.evaluate(() => {
        const element = document.activeElement
        if (!element.closest('main')) return false
        const bar = document.querySelector('nav[aria-label="Barra inferior"]').getBoundingClientRect()
        return element.getBoundingClientRect().bottom > bar.top ? element.outerHTML.slice(0, 120) : false
      })
      expect.soft(hidden, path).toBe(false)
    }
  }
})
