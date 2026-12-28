import { request } from './apiClient'
import { keyFor } from './pendingKeys'
import { clearSession, saveToken } from './session'

const post = (path, body) => request(path, { method: 'POST', body })

/** Errores con los que la API asegura que no la hizo. Con otros, como un 401, pudo hacerse en un intento anterior. */
const REJECTED = [400, 404, 409, 422]

/**
 * Operación que mueve dinero. Si no llegó la respuesta (sin conexión o falla del servidor) puede haberse hecho
 * igual: al reintentar la misma, también después de recargar, va la misma clave y la API devuelve el comprobante sin moverlo otra vez.
 * El error lo dice con `unconfirmed`: el saldo puede haber bajado ya, y no hay que exigirlo de nuevo para reintentar.
 */
const operate = async (path, body) => {
  const { key, forget } = keyFor(path + JSON.stringify(body))
  try {
    const receipt = await request(path, { method: 'POST', body, headers: { 'Idempotency-Key': key } })
    forget()
    return receipt
  } catch (failure) {
    if (REJECTED.includes(failure.status)) forget()
    else failure.unconfirmed = true
    throw failure
  }
}

/** Cuentas que carga `scripts/seed-demo.sh`. */
export const DEMO_ACCOUNT = { username: 'demo', password: 'Demo1234!' }

const enter = async (path, body) => {
  clearSession()
  const { token } = await post(path, body)
  saveToken(token)
}

/** Crea la cuenta y deja la sesión abierta. */
export const register = ({ username, email, password }) => enter('/auth/register', { username, email, password })

export const login = ({ username, password }) => enter('/auth/login', { username, password })

/** Datos del usuario con sesión: perfil, cuenta y tarjeta. */
export const getMe = () => request('/api/v1/me')

export const updateProfile = (profile) => request('/api/v1/me', { method: 'PUT', body: profile })

export const topUp = (amount, entity) => operate('/api/v1/movements/top-up', { amount, entity })

export const withdraw = (amount, entity) => operate('/api/v1/movements/withdrawal', { amount, entity })

/** `to`: alias, CVU o número de cuenta. */
export const transfer = ({ to, amount, note }) => operate('/api/v1/movements/transfer', { to, amount, note })

/** Lo único que se muestra de otra persona: `{ name, alias }`. */
export const findRecipient = (q) => request(`/api/v1/recipients?${new URLSearchParams({ q })}`)

/**
 * Página del historial, del más nuevo al más viejo: `{ items, page, totalPages, totalItems }`.
 * Filtros: `q`, `type` (varios, separados por comas), `from` y `to` (`2026-12-31`), `page` y `size`.
 */
export const getMovements = (filters = {}) => {
  const params = Object.entries(filters).filter(([, value]) => value !== undefined && value !== '')
  return request(`/api/v1/movements?${new URLSearchParams(params)}`)
}

/** Cuánto entró y salió en un mes (`2026-12`), y en qué: `{ month, income, expense, byType }`. */
export const getSummary = (month) => request(`/api/v1/movements/summary?${new URLSearchParams({ month })}`)

export const getMovement = (receipt) => request(`/api/v1/movements/${encodeURIComponent(receipt)}`)

/** Proyectos ficticios, con el costo ilustrativo de cada unidad de impacto. */
export const getProjects = () => request('/api/v1/projects')

/** Lo donado: `{ total, projects: [{ slug, name, total, donations, units, unit }] }`. */
export const getImpact = () => request('/api/v1/impact')

/** `project`: su `slug`. */
export const donate = (amount, project) => operate('/api/v1/movements/donation', { amount, project })

/** Pedirla de nuevo devuelve la misma. */
export const requestCard = () => post('/api/v1/card')

/** Número completo y código de seguridad: `{ number, cvv }`. */
export const getCardSecrets = () => request('/api/v1/card/secrets')

export const setCardActive = (active) => request('/api/v1/card', { method: 'PATCH', body: { active } })

/** Cobro con QR: `{ code, status, amount, note, to, mine, expiresAt }`; `status` es `PENDING`, `PAID` o `EXPIRED`. */
export const createPaymentRequest = (amount, note) => post('/api/v1/payment-requests', { amount, note })

export const getPaymentRequest = (code) => request(`/api/v1/payment-requests/${encodeURIComponent(code)}`)

export const payRequest = (code) => operate(`/api/v1/payment-requests/${encodeURIComponent(code)}/pay`)
