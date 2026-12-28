import { useState } from 'react'
import { DEMO_ACCOUNT, login } from '../services/wallet'

/** Se ofrece solo donde existe la cuenta de demo. */
export const hasDemoAccount = () => import.meta.env.VITE_DEMO_LOGIN === 'true'

/**
 * Ingreso con cualquier cuenta o, sin argumentos, con la de demo: `{ enter, busy, error }`.
 * `enter` dice si se pudo.
 */
export function useLogin () {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const enter = async (credentials = DEMO_ACCOUNT) => {
    setError('')
    setBusy(true)
    try {
      await login(credentials)
      return true
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
      return false
    }
  }

  return { enter, busy, error }
}
