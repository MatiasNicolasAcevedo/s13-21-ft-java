/** Sesión guardada en el navegador: solo el token. */
const KEY = 'token'
const listeners = new Set()

const notify = () => listeners.forEach((listener) => listener())

export const getToken = () => window.localStorage.getItem(KEY)

export const saveToken = (token) => {
  window.localStorage.setItem(KEY, token)
  notify()
}

export const clearSession = () => {
  window.localStorage.removeItem(KEY)
  notify()
}

/** Avisa cuando cambia la sesión, también desde otra pestaña. Devuelve la función para dejar de escuchar. */
export const subscribeToSession = (listener) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}
