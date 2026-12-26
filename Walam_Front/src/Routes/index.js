import { lazy } from 'react'

const CVUUser = lazy(() => import('./CVUUser/Component/CVUUser'))
const DashboardUser = lazy(() => import('./DashboardUser/Component/DashboardUser'))
const Donate = lazy(() => import('./Donate/Component/Donate'))
const ForeignExchange = lazy(() => import('./ForeignExchange/Component/ForeignExchange'))
const Help = lazy(() => import('./Help/Component/Help'))
const HistoryDetails = lazy(() => import('./HistoryDetails/Component/HistoryDetails'))
const Login = lazy(() => import('./Login/Login'))
const More = lazy(() => import('./More/More'))
const MovementsHistory = lazy(() => import('./MovementsHistory/Component/MovementsHistory'))
const NotFound = lazy(() => import('./NotFound/NotFound'))
const OnBoarding = lazy(() => import('./OnBoarding/Component/OnBoarding'))
const Register = lazy(() => import('./Register/Register'))
const Transfer = lazy(() => import('./Transfer/Component/Transfer'))
const UsersDataForm = lazy(() => import('./UsersDataForm/Component/UsersDataForm'))
const VirtualCard = lazy(() => import('./VirtualCard/Component/VirtualCard'))
const VirtualCashier = lazy(() => import('./VirtualCashier/Component/VirtualCashier'))

export {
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
}
