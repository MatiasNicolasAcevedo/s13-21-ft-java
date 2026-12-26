import { lazy } from 'react'

const Activity = lazy(() => import('./Activity/Activity'))
const ExternalMovement = lazy(() => import('./ExternalMovement/ExternalMovement'))
const Home = lazy(() => import('./Home/Home'))
const Receipt = lazy(() => import('./Receipt/Receipt'))
const CVUUser = lazy(() => import('./CVUUser/Component/CVUUser'))
const Donate = lazy(() => import('./Donate/Component/Donate'))
const Help = lazy(() => import('./Help/Component/Help'))
const Login = lazy(() => import('./Login/Login'))
const More = lazy(() => import('./More/More'))
const NotFound = lazy(() => import('./NotFound/NotFound'))
const OnBoarding = lazy(() => import('./OnBoarding/Component/OnBoarding'))
const Register = lazy(() => import('./Register/Register'))
const Transfer = lazy(() => import('./Transfer/Transfer'))
const UsersDataForm = lazy(() => import('./UsersDataForm/Component/UsersDataForm'))
const VirtualCard = lazy(() => import('./VirtualCard/Component/VirtualCard'))

export {
  Activity,
  ExternalMovement,
  Home,
  Receipt,
  CVUUser,
  Donate,
  Help,
  Login,
  More,
  NotFound,
  OnBoarding,
  Register,
  Transfer,
  UsersDataForm,
  VirtualCard
}
