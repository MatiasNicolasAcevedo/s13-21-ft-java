import { Outlet } from 'react-router'


const MainLayout = () => {
  return (
    <div className='
    w-full
    h-full
    justify-self-center
    items-center
    grid-cols-1
    grid-rows-[1fr_auto_1fr]
    lg:grid-rows-[1r_auto_1fr]'
    >
      <main className='row-start-2'>
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
