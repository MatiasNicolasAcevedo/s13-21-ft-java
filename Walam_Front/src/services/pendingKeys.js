import { sessionOwner } from './session'

const STORE = 'ecopay-pending-operations'

/** Después de este tiempo, repetir lo mismo se toma como una operación nueva. */
const MAX_AGE = 60 * 60 * 1000

/**
 * Claves de las operaciones que quedaron sin respuesta, por persona. Van en `sessionStorage` porque la pantalla
 * de confirmar también sobrevive a una recarga: con otra clave, el dinero se movería dos veces.
 */
const read = () => {
  const saved = Object.entries(JSON.parse(window.sessionStorage.getItem(STORE)) ?? {})
  return Object.fromEntries(saved.filter(([, { since }]) => Date.now() - since < MAX_AGE))
}

const write = (keys) => window.sessionStorage.setItem(STORE, JSON.stringify(keys))

const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')

/** La clave de `operation`: la misma hasta que se la olvide con `forget`. */
export const keyFor = (operation) => {
  const id = `${sessionOwner()} ${operation}`
  const keys = read()
  const { key, since } = keys[id] ?? { key: newKey(), since: Date.now() }
  write({ ...keys, [id]: { key, since } })
  return { key, forget: () => write(Object.fromEntries(Object.entries(read()).filter(([other]) => other !== id))) }
}
