import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import Loader from '../components/Loader/Loader'
import { MainLayout, UserLayout } from '../Layouts'
import {
  CVUUser,
  DashboardUser,
  Donate,
  ForeignExchange,
  ForgotPassword,
  Help,
  HistoryDetails,
  Login,
  MovementsHistory,
  NotFound,
  OnBoarding,
  Register,
  Transfer,
  UsersDataForm,
  VirtualCard,
  VirtualCashier
} from '../Routes'

export const routes = [
  {
    element: <Suspense fallback={<Loader />}><MainLayout /></Suspense>,
    children: [
      { path: '/', element: <OnBoarding /> },
      { path: '/Register', element: <Register /> },
      { path: '/Login', element: <Login /> },
      { path: '/ForgotPassword', element: <ForgotPassword /> },
      {
        // Exige sesión: sin ella, lleva al login.
        element: <UserLayout />,
        children: [
          { path: '/DashboardUser', element: <DashboardUser /> },
          { path: '/Transfer', element: <Transfer /> },
          { path: '/MovementsHistory', element: <MovementsHistory /> },
          { path: '/HistoryDetails/:receipt', element: <HistoryDetails /> },
          { path: '/CVUUser', element: <CVUUser /> },
          { path: '/VirtualCashier', element: <VirtualCashier /> },
          { path: '/UsersDataForm', element: <UsersDataForm /> },
          { path: '/ForeignExchange', element: <ForeignExchange /> },
          { path: '/Help', element: <Help /> },
          { path: '/VirtualCard', element: <VirtualCard /> },
          { path: '/Donate', element: <Donate /> }
        ]
      },
      { path: '*', element: <NotFound /> }
    ]
  }
]

export const router = createBrowserRouter(routes)
