import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Al cambiar de pantalla, el foco pasa al contenido nuevo: el lector de pantalla lo anuncia y Tab sigue desde ahí.
 * La primera carga de la página no lo mueve. Devuelve la ref del `<main>`, que necesita `tabIndex={-1}`.
 */
export function useFocusOnChange (screen) {
  const { key } = useLocation()
  const main = useRef(null)
  const previous = useRef(key === 'default' ? screen : null)

  useEffect(() => {
    if (previous.current !== screen) main.current?.focus({ preventScroll: true })
    previous.current = screen
  }, [screen])

  return main
}
