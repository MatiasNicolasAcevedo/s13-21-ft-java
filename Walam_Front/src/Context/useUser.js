import { createContext, useContext } from 'react'

export const UserContext = createContext(null)

/** `{ user, error, refresh, setCard }`: `user` es null hasta que llega la primera respuesta. */
export const useUser = () => useContext(UserContext)
