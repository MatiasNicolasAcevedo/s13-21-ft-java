import { useState, useSyncExternalStore } from 'react'
import { newCode } from './demoApi'

const LINK = 'inline-flex min-h-11 items-center font-semibold underline underline-offset-4'

const TIPS = {
  '/transferir': 'Probá con el alias tomas.rivas.eco.',
  '/cobrar': 'Generá un QR y esperá unos segundos: alguien lo paga.',
  '/ingresar': 'También podés entrar como demo2, con la contraseña Demo1234!'
}

/** Un cobro de ejemplo nuevo cada vez que se entra a pagar. */
function ExampleRequest ({ router }) {
  const [code] = useState(() => newCode(21900))
  return <button type='button' className={LINK} onClick={() => router.navigate(`/pagar/${code}`)}>Abrir un cobro de ejemplo</button>
}

/** Aviso de la demo online: qué es simulado, qué probar en cada pantalla y cómo empezar de nuevo. */
export default function DemoBanner ({ router, onReset }) {
  const path = useSyncExternalStore(router.subscribe, () => router.state.location.pathname)
    .replace(router.basename ?? '', '').replace(/^\/*/, '/')
  return (
    <aside aria-label='Demo online' className='flex flex-wrap items-center gap-x-5 bg-monte px-5 py-1 text-sm text-white lg:px-10'>
      <p className='py-1'>Demo online: todo es simulado y queda en este navegador hasta mañana.</p>
      {TIPS[path] && <p className='py-1 font-semibold'>{TIPS[path]}</p>}
      {path === '/pagar' && <ExampleRequest router={router} />}
      <button type='button' className={`${LINK} lg:ml-auto`} onClick={onReset}>Empezar de nuevo</button>
    </aside>
  )
}
