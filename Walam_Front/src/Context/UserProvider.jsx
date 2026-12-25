import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMe } from '../services/wallet'
import { UserContext } from './useUser'

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  const refresh = useCallback(() => getMe().then(
    (me) => {
      setUser(me)
      setError('')
    },
    (failure) => setError(failure.message)
  ), [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(() => ({ user, error, refresh }), [user, error, refresh])
  return <UserContext value={value}>{children}</UserContext>
}
