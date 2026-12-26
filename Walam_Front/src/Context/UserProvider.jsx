import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { getMe } from '../services/wallet'
import { UserContext } from './useUser'

/** Datos del usuario. Se piden de nuevo en cada pantalla: el saldo también cambia cuando otra persona transfiere. */
export const UserProvider = ({ children }) => {
  const { pathname } = useLocation()
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
  const latest = useRef(0)

  const refresh = useCallback(() => {
    const turn = ++latest.current
    // Una respuesta que llega después de la de un pedido más nuevo no la pisa.
    const settle = (apply) => (value) => turn === latest.current && apply(value)
    return getMe().then(
      settle((me) => {
        setUser(me)
        setError('')
      }),
      settle((failure) => setError(failure.message))
    )
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh, pathname])

  const value = useMemo(() => ({ user, error, refresh }), [user, error, refresh])
  return <UserContext value={value}>{children}</UserContext>
}
