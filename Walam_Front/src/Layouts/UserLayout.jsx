import { useSyncExternalStore } from 'react'
import { Link, Navigate, Outlet } from 'react-router'
import { FaCircleQuestion } from 'react-icons/fa6'
import { FaBell } from 'react-icons/fa'
import { NavBar, DashboardDesktop } from '../components'
import { UserProvider } from '../Context/UserProvider'
import { getToken, subscribeToSession } from '../services/session'

const UserLayout = () => {
  const token = useSyncExternalStore(subscribeToSession, getToken)
  if (!token) return <Navigate to='/Login' replace />

  return (
    <UserProvider key={token}>
      <div className='
      box-border
      w-full
      h-full
      justify-self-center
      items-center
      grid-cols-1
      grid-rows-[1fr_auto_1fr]
      lg:grid-rows-[1r_auto_1fr]'
      >
        <header>
          <div className='w-full xl:hidden box-border'>
            <NavBar />
          </div>
        </header>
        <main className='flex flex-col gap-4  items-center xl:justify-center  bg-DashboardDesktop xl:bg-dashboard-bg xl:bg-cover xl:bg-center xl:bg-no-repeat  h-screen'>
          <div className='w-full hidden xl:flex bg-transparent pl-12'>
            <Link to='/'><img src='/img/Logox2.png' alt='Logo EcoPay' className='w-[200px] p-4' /></Link>
          </div>
          <div className='flex items-center justify-center h-screen overflow-hidden '>
            <div className='hidden xl:flex xl:w-[15%]'>
              <NavBar />
            </div>
            <div className='flex p-6 flex-col xl:border xl:rounded-xl text-white border-neutral-700 h-screen xl:h-[720px] xl:w-[70%] xl:gap-4'>
              <div className='hidden xl:flex xl:justify-end gap-3'>
                <FaBell />
                <Link to='/Help' className='flex gap-1'>
                  <FaCircleQuestion />
                  <p className='mt-[-5px]'>Ayuda</p>
                </Link>
              </div>
              <div className='flex xl:gap-4'>
                <DashboardDesktop />
                <Outlet />
              </div>
            </div>
          </div>
        </main>
      </div>
    </UserProvider>
  )
}

export default UserLayout
