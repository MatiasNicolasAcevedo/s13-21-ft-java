import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import { AuthLayout, UserLayout } from '../Layouts'
import {
  AccountData,
  Activity,
  Card,
  Collect,
  CollectCode,
  Donate,
  DonateTo,
  ExternalMovement,
  Help,
  Home,
  Landing,
  Login,
  More,
  NotFound,
  Pay,
  PayCode,
  Profile,
  Receipt,
  Register,
  Transfer
} from '../Routes'

export const routes = [
  { path: '/', element: <Suspense><Landing /></Suspense> },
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
      { path: '/cuenta', element: <AccountData /> },
      { path: '/cargar', element: <ExternalMovement key='topUp' kind='topUp' /> },
      { path: '/retirar', element: <ExternalMovement key='withdraw' kind='withdraw' /> },
      { path: '/perfil', element: <Profile /> },
      { path: '/ayuda', element: <Help /> },
      { path: '/tarjeta', element: <Card /> },
      { path: '/donar', element: <Donate /> },
      { path: '/donar/:slug', element: <DonateTo /> },
      { path: '/cobrar', element: <Collect /> },
      { path: '/cobrar/:code', element: <CollectCode /> },
      { path: '/pagar', element: <Pay /> },
      { path: '/pagar/:code', element: <PayCode /> },
      { path: '/mas', element: <More /> }
    ]
  },
  { path: '*', element: <Suspense><NotFound /></Suspense> }
]

export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
