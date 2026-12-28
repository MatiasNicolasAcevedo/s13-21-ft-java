/** Sesión guardada en el navegador: solo el token. Con nombre propio: en GitHub Pages, varios sitios comparten el almacenamiento. */
const KEY = 'ecopay-token'
const listeners = new Set()

/** Cómo terminó la última sesión de esta pestaña: `true` si venció, `false` si se cerró y `null` si no hubo. */
let expired = null

export const sessionExpired = () => expired

const notify = () => listeners.forEach((listener) => listener())

export const getToken = () => window.localStorage.getItem(KEY)

/** Usuario de la sesión según su token, o `''` si no se puede leer. Solo para separar datos locales: no prueba quién es. */
export const sessionOwner = () => {
  try {
    const payload = getToken().split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    return JSON.parse(atob(payload)).sub ?? ''
  } catch {
    return ''
  }
}

export const saveToken = (token) => {
  expired = null
  window.localStorage.setItem(KEY, token)
  notify()
}

export const clearSession = ({ expired: isExpired = false } = {}) => {
  expired = isExpired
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
