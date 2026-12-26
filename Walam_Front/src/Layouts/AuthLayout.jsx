import { Suspense, useSyncExternalStore } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router'
import Logo from '../components/Logo'
import Ridges from '../components/Ridges'
import { Loading } from '../components/States'
import { getToken, subscribeToSession } from '../services/session'
import { useFocusOnChange } from './useFocusOnChange'

/** Registro e ingreso. Con sesión no hay nada que hacer acá: sigue a la pantalla que se había pedido. */
export default function AuthLayout () {
  const token = useSyncExternalStore(subscribeToSession, getToken)
  const { pathname, state } = useLocation()
  const main = useFocusOnChange(pathname)
  if (token) return <Navigate to={state?.from ?? '/inicio'} replace />

  return (
    <div className='grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-1'>
      <header className='relative h-44 overflow-hidden bg-[#e6f3da] lg:h-auto'>
        <Ridges className='absolute inset-x-0 bottom-0 h-full w-full' />
        <Link to='/' className='absolute top-5 left-5 rounded-control text-monte lg:top-10 lg:left-10'>
          <Logo />
        </Link>
      </header>
      <main ref={main} tabIndex={-1} className='flex justify-center px-5 py-8 outline-none lg:items-center lg:px-10'>
        <div className='flex w-full max-w-md flex-col gap-6'>
          <Suspense fallback={<Loading />}><Outlet /></Suspense>
          <p className='border-t border-line pt-4 text-sm text-muted'>EcoPay es un proyecto de portfolio. El dinero es ficticio: no uses datos ni contraseñas reales.</p>
        </div>
      </main>
    </div>
  )
}
