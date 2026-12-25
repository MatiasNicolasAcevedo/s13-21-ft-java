import { lazy } from 'react'

const CVUUser = lazy(() => import('./CVUUser/Component/CVUUser'))
const DashboardUser = lazy(() => import('./DashboardUser/Component/DashboardUser'))
const Donate = lazy(() => import('./Donate/Component/Donate'))
const ForeignExchange = lazy(() => import('./ForeignExchange/Component/ForeignExchange'))
const ForgotPassword = lazy(() => import('./ForgotPassword/Component/ForgotPassword'))
const Help = lazy(() => import('./Help/Component/Help'))
const HistoryDetails = lazy(() => import('./HistoryDetails/Component/HistoryDetails'))
const Login = lazy(() => import('./Login/Component/Login'))
const MovementsHistory = lazy(() => import('./MovementsHistory/Component/MovementsHistory'))
const NotFound = lazy(() => import('./NotFound/Component/NotFound'))
const OnBoarding = lazy(() => import('./OnBoarding/Component/OnBoarding'))
const Register = lazy(() => import('./Register/Component/Register'))
const Transfer = lazy(() => import('./Transfer/Component/Transfer'))
const UsersDataForm = lazy(() => import('./UsersDataForm/Component/UsersDataForm'))
const VirtualCard = lazy(() => import('./VirtualCard/Component/VirtualCard'))
const VirtualCashier = lazy(() => import('./VirtualCashier/Component/VirtualCashier'))

export {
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
}
