import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import { AuthLayout, UserLayout } from '../Layouts'
import {
  CVUUser,
  DashboardUser,
  Donate,
  ForeignExchange,
  Help,
  HistoryDetails,
  Login,
  More,
  MovementsHistory,
  NotFound,
  OnBoarding,
  Register,
  Transfer,
  UsersDataForm,
  VirtualCard,
  VirtualCashier
} from '../Routes'

/** Pantallas que todavía tienen el diseño anterior, hechas para fondo oscuro. Salen con T-027 y T-028. */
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
      { path: '/inicio', element: legacy(<DashboardUser />) },
      { path: '/transferir', element: legacy(<Transfer />) },
      { path: '/actividad', element: legacy(<MovementsHistory />) },
      { path: '/actividad/:receipt', element: legacy(<HistoryDetails />) },
      { path: '/cuenta', element: legacy(<CVUUser />) },
      { path: '/cargar', element: legacy(<VirtualCashier />) },
      { path: '/retirar', element: legacy(<VirtualCashier />) },
      { path: '/perfil', element: legacy(<UsersDataForm />) },
      { path: '/divisas', element: legacy(<ForeignExchange />) },
      { path: '/ayuda', element: legacy(<Help />) },
      { path: '/tarjeta', element: legacy(<VirtualCard />) },
      { path: '/donar', element: legacy(<Donate />) },
      { path: '/mas', element: <More /> }
    ]
  },
  { path: '*', element: <Suspense><NotFound /></Suspense> }
]

export const router = createBrowserRouter(routes)
