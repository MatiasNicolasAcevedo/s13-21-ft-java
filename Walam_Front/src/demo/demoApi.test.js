import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { createDemoApi, newCode } from './demoApi'
import { PROJECTS } from './seed'

const DAY = 24 * 60 * 60 * 1000
let now, api, keys

const call = (method, path, { token, body, key = `clave-${keys++}` } = {}) =>
  api.answer({ method, url: `https://demo.invalid${path}`, token, key, body })
const enter = (username) => call('POST', '/auth/login', { body: { username, password: 'Demo1234!' } }).body.token
const v1 = (token) => (method, path, options) => call(method, `/api/v1${path}`, { token, ...options })
const balance = (as) => as('GET', '/me').body.account.balance

beforeEach(() => {
  now = Date.parse('2026-12-28T15:00:00Z')
  keys = 0
  window.localStorage.clear()
  api = createDemoApi(window.localStorage, () => now)
})

describe('datos', () => {
  it('los proyectos son los de la base', () => {
    const sql = readFileSync('../Walam/src/main/resources/db/migration/V3__donations_card_and_payment_requests.sql', 'utf8')
    for (const { slug, name, place, description, unitCost, unitSingular, unitPlural } of PROJECTS) {
      expect(sql.replace(/\s+/g, ' ')).toContain(`('${slug}', '${name}', '${place}', '${description}', ${unitCost}, '${unitSingular}', '${unitPlural}')`)
    }
  })

  it('arranca con las cuentas de demo y su actividad, con saldo que cierra', () => {
    const as = v1(enter('demo'))
    const { items, totalItems } = as('GET', '/movements?size=50').body
    const cents = items.reduce((sum, { income, amount }) => sum + (income ? 1 : -1) * Math.round(amount * 100), 0)

    expect(as('GET', '/me').body).toMatchObject({ firstName: 'Sofía', alias: 'sofia.ledesma.eco', card: { holder: 'Sofía Ledesma', active: true } })
    expect(items).toHaveLength(totalItems)
    expect(balance(as)).toBe(cents / 100)
    expect(items[0].createdAt).toBe('2026-12-27T22:44:00.000Z')
  })

  it('al día siguiente se renuevan', () => {
    v1(enter('demo'))('POST', '/movements/top-up', { body: { amount: 1, entity: 'Banco' } })
    const before = balance(v1(enter('demo')))
    now += DAY

    expect(balance(v1(enter('demo')))).toBe(before - 1)
  })

  it('empezar de nuevo borra lo hecho', () => {
    const as = v1(enter('demo'))
    const before = balance(as)
    as('POST', '/movements/top-up', { body: { amount: 500, entity: 'Banco' } })
    api.reset()

    expect(balance(as)).toBe(before)
  })
})

describe('sesión', () => {
  it('crea una cuenta sin guardar la contraseña', () => {
    const { status, body } = call('POST', '/auth/register', { body: { username: 'Vera', email: 'v@example.com', password: 'Secreta1!' } })

    expect(status).toBe(200)
    expect(v1(body.token)('GET', '/me').body).toMatchObject({ username: 'Vera', card: null, account: { balance: 0 } })
    expect(JSON.stringify(window.localStorage)).not.toContain('Secreta1!')
    expect(call('POST', '/auth/register', { body: { username: 'vera' } }).status).toBe(409)
  })

  it('dos usuarios parecidos no comparten alias', () => {
    const [first, second, symbols] = ['ana.b', 'anab', '___'].map((username) => call('POST', '/auth/register', { body: { username } }).body.token)

    expect(v1(first)('GET', '/me').body.alias).toBe('anab.demo.eco')
    expect(v1(second)('GET', '/me').body.alias).toBe('anab2.demo.eco')
    expect(v1(symbols)('GET', '/me').body.alias).toBe('cuenta.demo.eco')
    expect(v1(first)('GET', '/recipients?q=anab2.demo.eco').body.name).toBe('anab2.demo.eco')
  })

  it('rechaza una contraseña mala, una sesión que no existe y una ruta desconocida', () => {
    expect(call('POST', '/auth/login', { body: { username: 'demo', password: 'x' } }).status).toBe(401)
    expect(call('GET', '/api/v1/me', { token: 'x' }).status).toBe(401)
    expect(v1(enter('demo'))('GET', '/nada').status).toBe(404)
  })

  it('guarda los datos personales y no repite un documento', () => {
    const as = v1(enter('demo'))
    const profile = as('GET', '/me').body

    expect(as('PUT', '/me', { body: { firstName: 'Lucía', lastName: 'Paz', noIdentidad: '1234567' } }).body.firstName).toBe('Lucía')
    expect(as('PUT', '/me', { body: { ...profile, noIdentidad: '31222333' } }).status).toBe(409)
  })
})

describe('dinero', () => {
  it('transferir mueve el saldo de las dos personas con el mismo comprobante', () => {
    const [demo, demo2] = [v1(enter('demo')), v1(enter('demo2'))]
    const [before, before2] = [balance(demo), balance(demo2)]

    const { status, body } = demo('POST', '/movements/transfer', { body: { to: 'TOMAS.RIVAS.ECO', amount: 10.1, note: ' Café ' } })

    expect(status).toBe(201)
    expect(body).toMatchObject({ type: 'TRANSFER_OUT', income: false, amount: 10.1, counterparty: 'Tomás Rivas', note: 'Café' })
    expect(balance(demo)).toBeCloseTo(before - 10.1, 2)
    expect(balance(demo2)).toBeCloseTo(before2 + 10.1, 2)
    expect(demo2('GET', `/movements/${body.receipt}`).body).toMatchObject({ type: 'TRANSFER_IN', counterparty: 'Sofía Ledesma' })
  })

  it('la misma clave no mueve el dinero dos veces', () => {
    const as = v1(enter('demo'))
    const send = (amount) => as('POST', '/movements/withdrawal', { key: 'repetida', body: { amount, entity: 'Banco' } })
    const first = send(100)
    const after = balance(as)

    expect(send(100).body.receipt).toBe(first.body.receipt)
    expect(balance(as)).toBe(after)
    expect(send(200).status).toBe(409)
  })

  it.each([
    ['sin saldo', '/movements/withdrawal', { amount: 9_999_999, entity: 'Banco' }, 422],
    ['importe cero', '/movements/top-up', { amount: 0, entity: 'Banco' }, 400],
    ['a la propia cuenta', '/movements/transfer', { amount: 1, to: 'sofia.ledesma.eco' }, 400],
    ['a nadie', '/movements/transfer', { amount: 1, to: 'no.existe.eco' }, 404],
    ['a un proyecto que no existe', '/movements/donation', { amount: 1, project: 'x' }, 404]
  ])('%s: no cambia el saldo', (_, path, body, status) => {
    const as = v1(enter('demo'))
    const before = balance(as)

    expect(as('POST', path, { body }).status).toBe(status)
    expect(balance(as)).toBe(before)
  })
})

describe('consultas', () => {
  it('filtra por tipo, texto y fecha, por páginas', () => {
    const as = v1(enter('demo'))

    expect(as('GET', '/movements?type=DONATION').body.items.every(({ type }) => type === 'DONATION')).toBe(true)
    expect(as('GET', '/movements?q=PIZZA').body.totalItems).toBe(1)
    expect(as('GET', '/movements?from=2026-12-27&to=2026-12-27').body.totalItems).toBe(1)
    expect(as('GET', '/movements?size=5&page=1').body).toMatchObject({ page: 1, items: { length: 5 } })
  })

  it('el resumen del mes cierra con sus partes', () => {
    const { income, expense, byType } = v1(enter('demo'))('GET', '/movements/summary?month=2026-12').body
    const sum = byType.reduce((total, item) => total + item.total, 0)

    expect(sum).toBeCloseTo(income + expense, 2)
    expect(byType.map(({ total }) => total)).toEqual(byType.map(({ total }) => total).toSorted((a, b) => b - a))
  })

  it('donar suma al impacto', () => {
    const as = v1(enter('demo2'))
    expect(as('GET', '/impact').body).toEqual({ total: 0, projects: [] })
    as('POST', '/movements/donation', { body: { amount: 1600, project: 'monte-nativo' } })

    expect(as('GET', '/impact').body).toEqual({
      total: 1600, projects: [{ slug: 'monte-nativo', name: 'Raíces del Monte', total: 1600, donations: 1, units: 1, unit: 'árbol nativo' }]
    })
  })

  it('la tarjeta se pide una vez y se puede pausar', () => {
    const as = v1(enter('demo2'))
    const { body: card } = as('POST', '/card')

    expect(as('POST', '/card').body).toEqual(card)
    expect(as('GET', '/card/secrets').body.number).toMatch(new RegExp(`^9990\\d{8}${card.lastDigits}$`))
    expect(as('PATCH', '/card', { body: { active: false } }).body.active).toBe(false)
    expect(as('GET', '/me').body.card.active).toBe(false)
  })
})

describe('cobros con QR', () => {
  const create = (as) => as('POST', '/payment-requests', { body: { amount: 600.5, note: 'Verduras' } }).body.code

  it('lo paga la otra persona una sola vez', () => {
    const [demo, demo2] = [v1(enter('demo')), v1(enter('demo2'))]
    const code = create(demo)

    expect(demo2('GET', `/payment-requests/${code}`).body).toMatchObject({ mine: false, status: 'PENDING', amount: 600.5, to: { name: 'Sofía Ledesma' } })
    expect(demo('POST', `/payment-requests/${code}/pay`).status).toBe(400)
    expect(demo2('POST', `/payment-requests/${code}/pay`).body).toMatchObject({ type: 'QR_PAYMENT', amount: 600.5 })
    expect(demo2('POST', `/payment-requests/${code}/pay`).status).toBe(409)
    expect(demo('GET', `/payment-requests/${code}`).body).toMatchObject({ mine: true, status: 'PAID' })
  })

  it('si nadie lo paga, a los segundos lo paga la otra persona', () => {
    const as = v1(enter('demo'))
    const before = balance(as)
    const code = create(as)
    expect(as('GET', `/payment-requests/${code}`).body.status).toBe('PENDING')
    now += 11_000

    expect(as('GET', `/payment-requests/${code}`).body.status).toBe('PAID')
    expect(balance(as)).toBeCloseTo(before + 600.5, 2)
  })

  it('vence a los 30 minutos', () => {
    const code = create(v1(enter('demo')))
    now += 31 * 60 * 1000
    const other = v1(enter('demo2'))

    expect(other('GET', `/payment-requests/${code}`).body.status).toBe('EXPIRED')
    expect(other('POST', `/payment-requests/${code}/pay`).status).toBe(409)
  })

  it('un código generado en otro dispositivo se puede pagar; uno inventado, no', () => {
    const as = v1(enter('demo'))

    expect(as('GET', `/payment-requests/${newCode(8500)}`).body).toMatchObject({ mine: false, amount: 8500, to: { name: 'Tomás Rivas' } })
    expect(as('GET', '/payment-requests/ABCDEFGH1234').status).toBe(404)
  })
})
