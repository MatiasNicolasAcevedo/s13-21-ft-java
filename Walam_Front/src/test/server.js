import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

export const API = 'http://api.test'

export const problem = (status, detail, errors) => new HttpResponse(
  JSON.stringify({ type: 'about:blank', status, detail, ...(errors && { errors }) }),
  { status, headers: { 'Content-Type': 'application/problem+json' } }
)

/** Usuario que devuelve la API simulada. Cada test arranca con uno nuevo. */
export let me

export const resetApi = () => {
  me = {
    username: 'ana',
    alias: 'sol.rio.eco',
    birthday: '1990-05-20T00:00:00.000+00:00',
    account: {
      cvu: '0000003100012345678901',
      numberAccount: 'WL00000001',
      balance: 1000,
      transactions: [
        { id: 1, type: 'DEPOSIT', amount: 1500 },
        { id: 2, type: 'WITHDRAW', amount: 500 }
      ]
    },
    card: null
  }
}

const move = (sign) => async ({ request }) => {
  const { amount } = await request.json()
  if (sign < 0 && amount > me.account.balance) return problem(422, 'Tu saldo no alcanza para esta operación.')
  me.account.balance += sign * amount
  return HttpResponse.text('ok')
}

export const server = setupServer(
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { password } = await request.json()
    return password === 'Demo1234!' ? HttpResponse.json({ token: 'token-de-ana' }) : problem(401, 'Usuario o contraseña incorrectos.')
  }),
  http.post(`${API}/auth/register`, () => HttpResponse.json({ token: 'token-nuevo' })),
  http.get(`${API}/api/v1/users`, () => HttpResponse.json(me)),
  http.put(`${API}/api/v1/user-update`, async ({ request }) => {
    Object.assign(me, await request.json())
    return HttpResponse.json(me)
  }),
  http.post(`${API}/api/v1/deposit`, move(1)),
  http.post(`${API}/api/v1/withdraw`, move(-1)),
  http.post(`${API}/api/v1/transfer`, move(-1)),
  http.get(`${API}/api/v1/transaction/:id`, ({ params }) => params.id === '1'
    ? HttpResponse.json({ id: 1, type: 'DEPOSIT', amount: 1500, date: '2026-12-20T15:30:00' })
    : problem(404, 'No encontramos ese movimiento.')),
  http.post(`${API}/api/v1/card/create`, () => {
    me.card = { cardNumber: '4000 1111 2222 3333', cvv: 123, expirationDate: '2031-12-20', cardHolder: 'Ana Paz' }
    return HttpResponse.text('ok')
  })
)
