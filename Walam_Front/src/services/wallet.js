import { request } from './apiClient'
import { clearSession, saveToken } from './session'

const post = (path, body) => request(path, { method: 'POST', body })

export const register = ({ username, email, password }) => post('/auth/register', { username, email, password })

export const login = async ({ username, password }) => {
  clearSession()
  const { token } = await post('/auth/login', { username, password })
  saveToken(token)
}

/** Datos del usuario con sesión: perfil, cuenta, movimientos y tarjeta. */
export const getMe = () => request('/api/v1/users')

export const updateProfile = (profile) => request('/api/v1/user-update', { method: 'PUT', body: profile })

export const deposit = (amount) => post('/api/v1/deposit', { amount })

export const withdraw = (amount) => post('/api/v1/withdraw', { amount })

export const transfer = ({ destinyAccount, amount }) => post('/api/v1/transfer', { destinyAccount, amount })

export const getTransaction = (id) => request(`/api/v1/transaction/${encodeURIComponent(id)}`)

export const createCard = () => post('/api/v1/card/create')
