import { useCallback, useEffect, useState } from 'react'

/**
 * Pide datos y devuelve `{ data, error, retry }`; sin `data` ni `error`, todavía está cargando.
 * `load` tiene que venir de `useCallback` o de `services`: si cambia, se pide de nuevo.
 */
export function useLoad (load) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    let current = true
    const settle = (outcome) => current && setResult({ load, attempt, ...outcome })
    load().then((data) => settle({ data }), (failure) => settle({ error: failure.message }))
    return () => { current = false }
  }, [load, attempt])

  const retry = useCallback(() => setAttempt((previous) => previous + 1), [])
  // Lo que llegó para otro pedido no se muestra.
  const { data, error } = result.load === load && result.attempt === attempt ? result : {}
  return { data, error, retry }
}
