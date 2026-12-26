import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import { AuthLayout, UserLayout } from '../Layouts'
import {
  Activity,
  CVUUser,
  Donate,
  ExternalMovement,
  Help,
  Home,
  Login,
  More,
  NotFound,
  OnBoarding,
  Receipt,
  Register,
  Transfer,
  UsersDataForm,
  VirtualCard
} from '../Routes'

/** Pantallas que todavía tienen el diseño anterior, hechas para fondo oscuro. Salen con T-028. */
const legacy = (screen) => <div className='rounded-surface bg-DashboardDesktop py-4 text-white [&_:focus-visible]:outline-white'>{screen}</div>

export const routes = [
  { path: '/', element: <Suspense><OnBoarding /></Suspense> },
  {
    element: <AuthLayout />,
    children: [
      { path: '/ingresar', element: <Login /> },
      { path: '/registro', element: <Register /> }
    ]
  },
  {
    // Exige sesión: sin ella, lleva a entrar.
    element: <UserLayout />,
    children: [
      { path: '/inicio', element: <Home /> },
      { path: '/transferir', element: <Transfer /> },
      { path: '/actividad', element: <Activity /> },
      { path: '/actividad/:receipt', element: <Receipt /> },
      { path: '/cuenta', element: legacy(<CVUUser />) },
      { path: '/cargar', element: <ExternalMovement key='topUp' kind='topUp' /> },
      { path: '/retirar', element: <ExternalMovement key='withdraw' kind='withdraw' /> },
      { path: '/perfil', element: legacy(<UsersDataForm />) },
      { path: '/ayuda', element: legacy(<Help />) },
      { path: '/tarjeta', element: legacy(<VirtualCard />) },
      { path: '/donar', element: legacy(<Donate />) },
      { path: '/mas', element: <More /> }
    ]
  },
  { path: '*', element: <Suspense><NotFound /></Suspense> }
]

export const router = createBrowserRouter(routes)
