import { FaUserCircle } from 'react-icons/fa'
import { IoIosArrowRoundForward } from 'react-icons/io'
import { Link } from 'react-router'
import { ActionButton, CardRequest, FormError, QuickLinks } from '../../../components'
import { useUser } from '../../../Context/useUser'
import { formatMoney } from '../../../utils/format'

const DashboardUserInfo = () => {
  const { user, error } = useUser()

  return (
    <div className='w-full flex flex-col justify-center items-center'>
        <FormError>{error}</FormError>
        <Link to='/perfil' className='flex gap-2 items-center w-full'>
          <FaUserCircle className='text-4xl' />
          <span className='text-xl grow'>Hola, <strong>{user?.username}</strong></span>
          <IoIosArrowRoundForward className='text-[40px]' />
        </Link>
        <section className='flex gap-6 w-full justify-between'>
          <div className='flex flex-col justify-evenly'>
            <p className='font-medium'>Disponible</p>
            <p className='text-2xl font-medium'>{user ? formatMoney(user.account.balance) : 'Cargando...'}</p>
            <Link to='/actividad' className='text-green-500 font-medium'>Historial de movimientos</Link>
          </div>
          <div className='flex flex-col pt-4 gap-4'>
            <ActionButton info='Depositar' option='option1' link='/cargar' />
            <ActionButton info='Transferir' option='option2' link='/transferir' />
            <ActionButton info='Extraer' option='option3' link='/retirar' />
          </div>
        </section>
        <CardRequest />
        <section className='w-full mt-8'>
          <QuickLinks />
        </section>
    </div>
  )
}

export default DashboardUserInfo
