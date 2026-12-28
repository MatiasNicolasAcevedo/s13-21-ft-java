import { Suspense, useSyncExternalStore } from 'react'
import { LuEllipsis, LuLogOut } from 'react-icons/lu'
import { Link, Navigate, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import Logo from '../components/Logo'
import { UserProvider } from '../Context/UserProvider'
import { useUser } from '../Context/useUser'
import { LoadError, Loading } from '../components/States'
import { clearSession, getToken, sessionExpired, subscribeToSession } from '../services/session'
import { ACTIVITY, CARD, HOME, SECONDARY, TRANSFER } from './sections'
import { useFocusOnChange } from './useFocusOnChange'

const SIDE_LINK = 'flex min-h-11 items-center gap-3 rounded-control px-3 font-semibold text-muted hover:bg-hoja-soft hover:text-monte aria-[current=page]:bg-hoja-soft aria-[current=page]:text-monte'
const TAB = 'group flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted aria-[current=page]:text-hoja'

const SideLink = ({ to, label, Icon }) => (
  <li>
    <NavLink to={to} className={SIDE_LINK}>
      <Icon aria-hidden='true' className='text-xl' />{label}
    </NavLink>
  </li>
)

const Tab = ({ to, label, Icon, main = false }) => (
  <li>
    <NavLink to={to} className={TAB}>
      <Icon aria-hidden='true' className={main ? 'size-8 rounded-full bg-hoja p-1.5 text-white' : 'h-8 text-2xl'} />{label}
    </NavLink>
  </li>
)

/** Hay un saldo a la vista, pero puede ser viejo. Si no hay ninguno, el error lo muestra cada pantalla. */
function StaleBalance () {
  const { user, error, refresh } = useUser()
  if (!user || !error) return null
  return <div className='pb-6'><LoadError onRetry={refresh}>No pudimos actualizar tu saldo: el que ves puede ser viejo.</LoadError></div>
}

/** Pantallas con sesión: barra inferior en celular y lateral en escritorio. Sin sesión, lleva a entrar. */
export default function UserLayout () {
  const token = useSyncExternalStore(subscribeToSession, getToken)
  const { pathname, search, state } = useLocation()
  // En una operación con pasos, cada paso cuenta como otra pantalla.
  const main = useFocusOnChange(`${pathname} ${state?.step ?? ''}`)

  if (!token) {
    const expired = sessionExpired()
    // Si la cerró a propósito, al volver a entrar empieza desde el inicio.
    return <Navigate to='/ingresar' replace state={expired === false ? null : { from: pathname + search, expired }} />
  }

  return (
    <UserProvider key={token}>
      <a href='#contenido' className='sr-only z-20 rounded-control bg-hoja px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-3'>Ir al contenido</a>
      <div className='min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]'>
        <header className='flex items-center justify-between gap-4 px-5 pt-4 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-6 lg:overflow-y-auto lg:border-r lg:border-line lg:bg-surface lg:px-4 lg:py-6'>
          <Link to='/inicio' className='rounded-control text-hoja lg:px-3'><Logo /></Link>
          <nav aria-label='Secciones' className='hidden grow flex-col gap-6 lg:flex'>
            <ul className='flex flex-col gap-1'>
              {[HOME, ACTIVITY, TRANSFER, CARD].map((section) => <SideLink key={section.to} {...section} />)}
            </ul>
            <ul className='flex flex-col gap-1 border-t border-line pt-6'>
              {SECONDARY.map((section) => <SideLink key={section.to} {...section} />)}
            </ul>
            <button type='button' onClick={() => clearSession()} className={`${SIDE_LINK} mt-auto`}>
              <LuLogOut aria-hidden='true' className='text-xl' />Cerrar sesión
            </button>
          </nav>
          <p className='rounded-full border border-line px-3 py-1 text-sm text-muted lg:rounded-none lg:border-0'>Dinero ficticio</p>
        </header>
        <main id='contenido' ref={main} tabIndex={-1} className='px-5 pt-6 pb-28 outline-none lg:px-10 lg:py-10'>
          <StaleBalance />
          <Suspense fallback={<Loading />}><Outlet /></Suspense>
        </main>
        <nav aria-label='Barra inferior' className='fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden'>
          <ul className='mx-auto grid max-w-lg grid-cols-5'>
            <Tab {...HOME} />
            <Tab {...ACTIVITY} />
            <Tab {...TRANSFER} main />
            <Tab {...CARD} />
            <Tab to='/mas' label='Más' Icon={LuEllipsis} />
          </ul>
        </nav>
      </div>
      <ScrollRestoration storageKey='ecopay-scroll' />
    </UserProvider>
  )
}
