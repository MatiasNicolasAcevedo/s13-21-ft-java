import { toDay } from '../utils/format'
import { OPERATIONS, PEOPLE, PROJECTS } from './seed'

const STORE = 'ecopay-demo'
const PASSWORD = 'Demo1234!'
const DAY = 24 * 60 * 60 * 1000
const QR_VALIDITY = 30 * 60 * 1000
/** Quien prueba la demo suele estar solo: a los pocos segundos, la otra persona paga el cobro. */
const PAYS_AFTER = 10 * 1000
const MAX_CENTS = 10_000_000 * 100
/** El de `RandomText` en el back: sin I, L, O ni U. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const INCOME = ['TOP_UP', 'TRANSFER_IN', 'QR_COLLECTION']

/** Respuesta de error, con el mismo formato que la API. */
class Problem extends Error {
  constructor (status, detail) {
    super(detail)
    this.status = status
  }
}

const pick = (characters, length) => Array.from(crypto.getRandomValues(new Uint8Array(length)), (byte) => characters[byte % characters.length]).join('')
const checksum = (text) => ALPHABET[[...text].reduce((sum, character, i) => sum + ALPHABET.indexOf(character) * (i + 1), 0) % 32]

/**
 * Código de un cobro. Lleva el importe adentro: quien escanea el QR con otro dispositivo no tiene los datos de este
 * navegador, y así igual ve cuánto pagar.
 */
export const newCode = (amount) => {
  let rest = Math.round(amount * 100)
  let text = ''
  for (let i = 0; i < 6; i++) {
    text = ALPHABET[rest % 32] + text
    rest = Math.floor(rest / 32)
  }
  text += pick(ALPHABET, 5)
  return text + checksum(text)
}

/** Centavos de un código de `newCode`, o `null` si no lo es. */
const centsIn = (code) => {
  if (!/^[0-9A-Z]{12}$/.test(code) || checksum(code.slice(0, 11)) !== code[11]) return null
  const cents = [...code.slice(0, 6)].reduce((sum, character) => sum * 32 + ALPHABET.indexOf(character), 0)
  return cents > 0 && cents <= MAX_CENTS ? cents : null
}

const base64Url = (text) => btoa(text).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
const tokenOf = (username) => `demo.${base64Url(JSON.stringify({ sub: username }))}.demo`
const usernameIn = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))).sub
  } catch {
    return null
  }
}

const startOf = (day) => Date.parse(`${day}T00:00:00-03:00`)
const nameOf = ({ alias, profile }) => profile ? `${profile.firstName} ${profile.lastName}` : alias

const newUser = ({ username, email, alias, profile = null }) => ({
  username, email, alias, profile, cvu: `0000000${pick('0123456789', 15)}`, numberAccount: `WL${pick('0123456789', 8)}`, balance: 0, card: null
})

/** Las reglas de la API sobre `state`. Los importes van en centavos. */
class Wallet {
  constructor (state, now) {
    this.state = state
    this.now = now
  }

  user (username) {
    return this.state.users.find((user) => user.username === username)
  }

  add (user, type, cents, { counterparty, alias = null, note = null, key = null, receipt = `EP${pick(ALPHABET, 10)}`, project = null }) {
    const balance = user.balance + (INCOME.includes(type) ? cents : -cents)
    if (balance < 0) throw new Problem(422, 'Tu saldo no alcanza para esta operación.')
    user.balance = balance
    const movement = { owner: user.username, receipt, type, cents, counterparty, counterpartyAlias: alias, note, key, project, createdAt: this.now }
    this.state.movements.push(movement)
    return movement
  }

  external (user, type, cents, counterparty, key) {
    return this.add(user, type, cents, { counterparty, key })
  }

  between (from, to, [out, into], cents, note, key) {
    const sent = this.add(from, out, cents, { counterparty: nameOf(to), alias: to.alias, note, key })
    this.add(to, into, cents, { counterparty: nameOf(from), alias: from.alias, note, receipt: sent.receipt })
    return sent
  }

  donate (user, slug, cents, key) {
    const project = PROJECTS.find((candidate) => candidate.slug === slug)
    if (!project) throw new Problem(404, 'No encontramos ese proyecto.')
    return this.add(user, 'DONATION', cents, { counterparty: project.name, project: slug, key })
  }

  recipient (query) {
    const wanted = query.trim().toLowerCase()
    const found = this.state.users.find(({ alias, cvu, numberAccount }) => [alias, cvu, numberAccount.toLowerCase()].includes(wanted))
    if (!found) throw new Problem(404, 'No encontramos esa cuenta. Revisá el alias, CVU o número.')
    return found
  }

  /** Alias para una cuenta nueva. Si ya está tomado, suma un número. */
  newAlias (username) {
    const name = username.toLowerCase().replace(/[^a-z0-9]/g, '') || 'cuenta'
    const taken = (alias) => this.state.users.some((user) => user.alias === alias)
    let alias = `${name}.demo.eco`
    for (let i = 2; taken(alias); i++) alias = `${name}${i}.demo.eco`
    return alias
  }

  /** La otra persona de la demo. */
  other (user) {
    return this.user(user.username === 'demo2' ? 'demo' : 'demo2')
  }

  request (code, viewer) {
    let request = this.state.requests.find((candidate) => candidate.code === code)
    const cents = centsIn(code)
    if (!request && cents) {
      request = { code, owner: this.other(viewer).username, cents, note: 'Cobro de demostración', createdAt: this.now, paid: false }
      this.state.requests.push(request)
    }
    if (!request) throw new Problem(404, 'No encontramos ese cobro. Revisá el código.')
    return request
  }

  statusOf ({ paid, createdAt }) {
    if (paid) return 'PAID'
    return this.now > createdAt + QR_VALIDITY ? 'EXPIRED' : 'PENDING'
  }

  pay (user, request, key) {
    const owner = this.user(request.owner)
    if (owner === user) throw new Problem(400, 'Este cobro es tuyo: lo tiene que pagar otra persona.')
    const status = this.statusOf(request)
    if (status === 'PAID') throw new Problem(409, 'Este cobro ya se pagó.')
    if (status === 'EXPIRED') throw new Problem(409, 'Este código venció. Pedí uno nuevo.')
    const movement = this.between(user, owner, ['QR_PAYMENT', 'QR_COLLECTION'], request.cents, request.note, key)
    request.paid = true
    return movement
  }

  /** El cobro como lo ve `viewer`. Si es suyo y lleva un rato, la otra persona lo paga. */
  view (request, viewer) {
    const mine = request.owner === viewer.username
    if (mine && this.statusOf(request) === 'PENDING' && this.now > request.createdAt + PAYS_AFTER) {
      const payer = this.other(viewer)
      payer.balance = Math.max(payer.balance, request.cents)
      this.pay(payer, request, null)
    }
    const owner = this.user(request.owner)
    return {
      code: request.code,
      status: this.statusOf(request),
      amount: request.cents / 100,
      note: request.note,
      to: { name: nameOf(owner), alias: owner.alias },
      mine,
      expiresAt: new Date(request.createdAt + QR_VALIDITY).toISOString()
    }
  }
}

/** Mes y medio de actividad, con las fechas contadas desde hoy. */
const seed = (now) => {
  const today = toDay(now)
  const state = { day: today, users: PEOPLE.map(newUser), movements: [], requests: [] }
  for (const { days, time, user: username, operation, amount, who, note } of OPERATIONS) {
    const wallet = new Wallet(state, startOf(today) - days * DAY + (Number(time.slice(0, 2)) * 60 + Number(time.slice(3))) * 60 * 1000)
    const user = wallet.user(username)
    const cents = Math.round(amount * 100)
    if (operation === 'top-up') wallet.external(user, 'TOP_UP', cents, who)
    if (operation === 'withdrawal') wallet.external(user, 'WITHDRAWAL', cents, who)
    if (operation === 'transfer') wallet.between(user, wallet.user(who), ['TRANSFER_OUT', 'TRANSFER_IN'], cents, note)
    if (operation === 'donation') wallet.donate(user, who, cents)
    if (operation === 'qr') wallet.between(user, wallet.user(who), ['QR_PAYMENT', 'QR_COLLECTION'], cents, note)
  }
  state.users[0].card = newCard(now)
  return state
}

const newCard = (now) => ({
  number: `9990${pick('0123456789', 12)}`, cvv: pick('0123456789', 3), expiration: `${Number(toDay(now).slice(0, 4)) + 3}${toDay(now).slice(4, 7)}`, active: true
})

const cardOf = (user) => user.card && {
  lastDigits: user.card.number.slice(-4), holder: nameOf(user), expiration: user.card.expiration, active: user.card.active
}

const meOf = (user) => ({
  username: user.username,
  email: user.email,
  alias: user.alias,
  ...user.profile,
  account: { cvu: user.cvu, numberAccount: user.numberAccount, balance: user.balance / 100 },
  card: cardOf(user)
})

const receiptOf = ({ receipt, type, cents, counterparty, counterpartyAlias, note, createdAt }) => ({
  receipt, type, income: INCOME.includes(type), amount: cents / 100, counterparty, counterpartyAlias, note, createdAt: new Date(createdAt).toISOString()
})

const centsOf = (amount) => {
  const cents = Math.round(amount * 100)
  if (!(cents > 0 && cents <= MAX_CENTS)) throw new Problem(400, 'Revisá el importe.')
  return cents
}

/** Suma por `group` y ordena de mayor a menor. */
const totals = (movements, group) => [...Map.groupBy(movements, group)]
  .map(([name, items]) => ({ name, cents: items.reduce((sum, { cents }) => sum + cents, 0), count: items.length }))
  .sort((a, b) => b.cents - a.cents)

const search = (movements, params) => {
  const text = (params.get('q') ?? '').trim().toLowerCase()
  const types = params.get('type')?.split(',')
  const from = params.get('from') ? startOf(params.get('from')) : -Infinity
  const to = params.get('to') ? startOf(params.get('to')) + DAY : Infinity
  const found = movements.filter(({ type, createdAt, counterparty, counterpartyAlias, note, receipt }) =>
    (!types || types.includes(type)) && createdAt >= from && createdAt < to &&
    [counterparty, counterpartyAlias, note, receipt].some((value) => value?.toLowerCase().includes(text)))
  const page = Number(params.get('page') ?? 0)
  const size = Number(params.get('size') ?? 20)
  return {
    items: found.slice(page * size, (page + 1) * size).map(receiptOf),
    page,
    totalPages: Math.ceil(found.length / size),
    totalItems: found.length
  }
}

const summaryOf = (movements, month) => {
  const byType = totals(movements.filter(({ createdAt }) => toDay(createdAt).startsWith(month)), ({ type }) => type)
  const total = (income) => byType.filter(({ name }) => INCOME.includes(name) === income).reduce((sum, { cents }) => sum + cents, 0) / 100
  return { month, income: total(true), expense: total(false), byType: byType.map(({ name, cents, count }) => ({ type: name, total: cents / 100, count })) }
}

const impactOf = (movements) => {
  const donated = totals(movements.filter(({ project }) => project), ({ project }) => project)
  return {
    total: donated.reduce((sum, { cents }) => sum + cents, 0) / 100,
    projects: donated.map(({ name: slug, cents, count }) => {
      const { name, unitCost, unitSingular, unitPlural } = PROJECTS.find((project) => project.slug === slug)
      const units = Math.floor(cents / 100 / unitCost)
      return { slug, name, total: cents / 100, donations: count, units, unit: units === 1 ? unitSingular : unitPlural }
    })
  }
}

/** Una operación por clave: repetirla devuelve el comprobante sin mover el dinero otra vez. */
const once = (wallet, user, key, same, operate) => {
  const done = wallet.state.movements.find((movement) => movement.owner === user.username && movement.key === key)
  if (done && !same(done)) throw new Problem(409, 'Esa operación ya se hizo con otros datos. Empezá una nueva.')
  return [201, receiptOf(done ?? operate())]
}

const PUBLIC = {
  'POST /auth/register': (wallet, { body: { username, email } }) => {
    if (wallet.state.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) throw new Problem(409, 'Ese nombre de usuario ya está en uso.')
    // La contraseña no se guarda: en este navegador podría ser una de verdad.
    wallet.state.users.push(newUser({ username, email, alias: wallet.newAlias(username) }))
    return [200, { token: tokenOf(username) }]
  },
  'POST /auth/login': (wallet, { body: { username, password } }) => {
    const user = wallet.user(username)
    if (!user || (PEOPLE.some((person) => person.username === username) && password !== PASSWORD)) throw new Problem(401, 'Usuario o contraseña incorrectos.')
    return [200, { token: tokenOf(username) }]
  }
}

const PRIVATE = {
  'GET /me': (_, { user }) => [200, meOf(user)],
  'PUT /me': (wallet, { user, body }) => {
    if (wallet.state.users.some((other) => other !== user && other.profile?.noIdentidad === body.noIdentidad)) throw new Problem(409, 'Ese documento ya está registrado en otra cuenta.')
    user.profile = body
    return [200, meOf(user)]
  },
  'POST /movements/top-up': (wallet, { user, key, body }) => {
    const cents = centsOf(body.amount)
    return once(wallet, user, key, (done) => done.type === 'TOP_UP' && done.cents === cents && done.counterparty === body.entity,
      () => wallet.external(user, 'TOP_UP', cents, body.entity, key))
  },
  'POST /movements/withdrawal': (wallet, { user, key, body }) => {
    const cents = centsOf(body.amount)
    return once(wallet, user, key, (done) => done.type === 'WITHDRAWAL' && done.cents === cents && done.counterparty === body.entity,
      () => wallet.external(user, 'WITHDRAWAL', cents, body.entity, key))
  },
  'POST /movements/transfer': (wallet, { user, key, body }) => {
    const cents = centsOf(body.amount)
    const to = wallet.recipient(body.to)
    if (to === user) throw new Problem(400, 'No podés transferirte a tu propia cuenta.')
    return once(wallet, user, key, (done) => done.type === 'TRANSFER_OUT' && done.cents === cents && done.counterpartyAlias === to.alias,
      () => wallet.between(user, to, ['TRANSFER_OUT', 'TRANSFER_IN'], cents, body.note?.trim() || null, key))
  },
  'POST /movements/donation': (wallet, { user, key, body }) => {
    const cents = centsOf(body.amount)
    return once(wallet, user, key, (done) => done.project === body.project && done.cents === cents,
      () => wallet.donate(user, body.project, cents, key))
  },
  'GET /movements': (_, { movements, params }) => [200, search(movements, params)],
  'GET /movements/summary': (_, { movements, params }) => [200, summaryOf(movements, params.get('month'))],
  'GET /movements/:id': (_, { movements, id }) => {
    const movement = movements.find(({ receipt }) => receipt === id)
    if (!movement) throw new Problem(404, 'No encontramos ese movimiento.')
    return [200, receiptOf(movement)]
  },
  'GET /recipients': (wallet, { params }) => {
    const found = wallet.recipient(params.get('q'))
    return [200, { name: nameOf(found), alias: found.alias }]
  },
  'GET /projects': () => [200, PROJECTS],
  'GET /impact': (_, { movements }) => [200, impactOf(movements)],
  'POST /card': (wallet, { user }) => {
    user.card ??= newCard(wallet.now)
    return [200, cardOf(user)]
  },
  'PATCH /card': (_, { user, body }) => {
    user.card.active = body.active
    return [200, cardOf(user)]
  },
  'GET /card/secrets': (_, { user }) => [200, { number: user.card.number, cvv: user.card.cvv }],
  'POST /payment-requests': (wallet, { user, body }) => {
    const cents = centsOf(body.amount)
    const request = { code: newCode(body.amount), owner: user.username, cents, note: body.note?.trim() || null, createdAt: wallet.now, paid: false }
    wallet.state.requests.push(request)
    return [201, wallet.view(request, user)]
  },
  'GET /payment-requests/:id': (wallet, { user, id }) => [200, wallet.view(wallet.request(id, user), user)],
  'POST /payment-requests/:id/pay': (wallet, { user, id, key }) => {
    const request = wallet.request(id, user)
    return once(wallet, user, key, (done) => done.type === 'QR_PAYMENT' && done.cents === request.cents, () => wallet.pay(user, request, key))
  }
}

const matchPrivate = (method, path) => {
  const exact = PRIVATE[`${method} ${path}`]
  if (exact) return [exact]
  const [, before, id, after = ''] = path.match(/^(\/[a-z-]+)\/([^/]+)(\/[a-z]+)?$/) ?? []
  return [PRIVATE[`${method} ${before}/:id${after}`], id]
}

/**
 * La API de EcoPay simulada, con los datos en `storage`. Devuelve `answer(pedido)` → `{ status, body }`, con pedidos
 * `{ method, url, token, key, body }`. Los datos se renuevan cada día: así las fechas siempre son recientes.
 */
export const createDemoApi = (storage, clock = Date.now) => {
  const load = () => {
    const saved = JSON.parse(storage.getItem(STORE))
    return saved?.day === toDay(clock()) ? saved : seed(clock())
  }

  const answer = ({ method = 'GET', url, token, key, body }) => {
    const { pathname, searchParams: params } = new URL(url)
    const wallet = new Wallet(load(), clock())
    try {
      const open = PUBLIC[`${method} ${pathname}`]
      const user = wallet.user(usernameIn(token))
      if (!open && !user) throw new Problem(401, 'Iniciá sesión para seguir.')
      const [handle, id] = open ? [open] : matchPrivate(method, pathname.replace('/api/v1', ''))
      if (!handle) throw new Problem(404, 'No encontramos esa dirección.')
      const movements = wallet.state.movements.filter(({ owner }) => owner === user?.username).toReversed().sort((a, b) => b.createdAt - a.createdAt)
      const [status, content] = handle(wallet, { user, movements, id: id && decodeURIComponent(id), params, key, body })
      storage.setItem(STORE, JSON.stringify(wallet.state))
      return { status, body: content }
    } catch (failure) {
      // Lo que quedó a medias no se guarda.
      if (!(failure instanceof Problem)) throw failure
      return { status: failure.status, body: { type: 'about:blank', status: failure.status, detail: failure.message } }
    }
  }

  return { answer, reset: () => storage.removeItem(STORE) }
}
