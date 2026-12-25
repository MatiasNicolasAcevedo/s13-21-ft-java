import { Link } from 'react-router'

const NotFound = () => {
  return (
    <div className='bg-DashboardDesktop text-white h-screen flex flex-col gap-4 justify-center items-center'>
      <h1 className='text-2xl font-bold'>No encontramos esa página</h1>
      <Link to='/' className='underline'>Ir al inicio</Link>
    </div>
  )
}

export default NotFound
