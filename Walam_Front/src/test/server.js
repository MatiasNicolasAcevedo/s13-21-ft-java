import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'http://api.test'

export const problem = (status, detail, errors) => new HttpResponse(
  JSON.stringify({ type: 'about:blank', status, detail, ...(errors && { errors }) }),
  { status, headers: { 'Content-Type': 'application/problem+json' } }
)

/** Usuario que devuelve la API simulada. Cada test arranca con uno nuevo. */
export let me

/** Historial que devuelve la API simulada. */
export let movements

export const resetApi = () => {
  me = {
    username: 'ana',
    alias: 'sol.rio.eco',
    birthday: '1990-05-20',
    account: {
      cvu: '0000003100012345678901',
      numberAccount: 'WL00000001',
      balance: 1000
    },
    card: null
  }
  movements = [
    { receipt: 'EP0000000002', type: 'TRANSFER_OUT', income: false, amount: 500, counterparty: 'Beto Paz', note: 'Cena', createdAt: '2026-12-21T12:00:00Z' },
    { receipt: 'EP0000000001', type: 'TOP_UP', income: true, amount: 1500, counterparty: 'Banco Demo', note: null, createdAt: '2026-12-20T18:30:00Z' }
  ]
}

const PAGE_SIZE = 2

const move = (sign) => async ({ request }) => {
  if (!request.headers.get('Idempotency-Key')) return problem(400, 'El pedido no es válido.')
  const { amount } = await request.json()
  if (sign < 0 && amount > me.account.balance) return problem(422, 'Tu saldo no alcanza para esta operación.')
  me.account.balance += sign * amount
  return HttpResponse.json({ receipt: 'EP0000000003', amount }, { status: 201 })
}

export const server = setupServer(
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { password } = await request.json()
    return password === 'Demo1234!' ? HttpResponse.json({ token: 'token-de-ana' }) : problem(401, 'Usuario o contraseña incorrectos.')
  }),
  http.post(`${API}/auth/register`, () => HttpResponse.json({ token: 'token-nuevo' })),
  http.get(`${API}/api/v1/me`, () => HttpResponse.json(me)),
  http.put(`${API}/api/v1/me`, async ({ request }) => {
    Object.assign(me, await request.json())
    return HttpResponse.json(me)
  }),
  http.post(`${API}/api/v1/movements/top-up`, move(1)),
  http.post(`${API}/api/v1/movements/withdrawal`, move(-1)),
  http.post(`${API}/api/v1/movements/transfer`, move(-1)),
  http.post(`${API}/api/v1/movements/donation`, move(-1)),
  http.get(`${API}/api/v1/projects`, () => HttpResponse.json([
    { slug: 'monte-nativo', name: 'Raíces del Monte', unitCost: 1500, unitSingular: 'árbol nativo' }
  ])),
  http.get(`${API}/api/v1/movements`, ({ request }) => {
    const params = new URL(request.url).searchParams
    const page = Number(params.get('page'))
    const found = movements.filter(({ counterparty, note }) =>
      `${counterparty} ${note ?? ''}`.toLowerCase().includes(params.get('q').toLowerCase()))
    return HttpResponse.json({
      items: found.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
      page,
      totalPages: Math.ceil(found.length / PAGE_SIZE),
      totalItems: found.length
    })
  }),
  http.get(`${API}/api/v1/movements/:receipt`, ({ params }) => {
    const movement = movements.find(({ receipt }) => receipt === params.receipt)
    return movement ? HttpResponse.json(movement) : problem(404, 'No encontramos ese movimiento.')
  }),
  http.post(`${API}/api/v1/card`, () => {
    me.card = { lastDigits: '3333', holder: 'Ana Paz', expiration: '2031-12', active: true }
    return HttpResponse.json(me.card)
  }),
  http.patch(`${API}/api/v1/card`, async ({ request }) => {
    Object.assign(me.card, await request.json())
    return HttpResponse.json(me.card)
  }),
  http.get(`${API}/api/v1/card/secrets`, () => HttpResponse.json({ number: '9990111122223333', cvv: '012' }))
)
