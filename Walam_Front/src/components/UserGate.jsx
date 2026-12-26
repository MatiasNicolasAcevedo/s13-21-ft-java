import { useUser } from '../Context/useUser'
import { LoadError, Loading } from './States'

/** Espera los datos del usuario y se los pasa a `children(user)`. Mientras tanto muestra la carga o el error. */
export default function UserGate ({ children }) {
  const { user, error, refresh } = useUser()
  if (user) return children(user)
  return error ? <LoadError onRetry={refresh}>{error}</LoadError> : <Loading />
}
