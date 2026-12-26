import { clearSession, getToken } from './session'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

const NETWORK_ERROR = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.'
const UNEXPECTED_ERROR = 'Algo falló de nuestro lado. Probá de nuevo en unos minutos.'

/** Error de la API. `message` se le puede mostrar al usuario; `fields` dice qué corregir en cada campo. */
export class ApiError extends Error {
  constructor (message, { status = 0, fields = {}, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

/**
 * Único punto de salida a la red. Devuelve el cuerpo de la respuesta y lanza `ApiError` si algo falla.
 * Un 401 en un pedido con sesión significa que venció: la cierra.
 */
export async function request (path, { method = 'GET', body, headers } = {}) {
  const token = getToken()
  let response
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
  } catch (cause) {
    throw new ApiError(NETWORK_ERROR, { cause })
  }

  const isJson = /json/.test(response.headers.get('Content-Type') ?? '')
  const content = isJson ? await response.json().catch(() => null) : await response.text()
  if (response.ok) return content

  if (response.status === 401 && token && token === getToken()) clearSession({ expired: true })
  const { detail, errors } = content ?? {}
  throw new ApiError(response.status >= 500 || !detail ? UNEXPECTED_ERROR : detail, {
    status: response.status,
    fields: errors ?? {}
  })
}
