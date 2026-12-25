import { FaUserCircle } from 'react-icons/fa'
import { IoIosArrowRoundForward } from 'react-icons/io'
import { Link } from 'react-router'
import { ActionButton, CardRequest, FormError, QuickLinks } from '../../../components'
import { useUser } from '../../../Context/useUser'
import { formatMoney } from '../../../utils/format'
import { MovementsHistory } from '../../index.js'

const DashboardUserInfo = () => {
  const { user, error } = useUser()

  return (
    <>
      <div className='w-[85%] flex flex-col justify-center items-center xl:hidden'>
        <FormError>{error}</FormError>
        <Link to='/UsersDataForm' className='flex gap-2 items-center w-full'>
          <FaUserCircle className='text-4xl' />
          <span className='text-xl grow'>Hola, <strong>{user?.username}</strong></span>
          <IoIosArrowRoundForward className='text-[40px]' />
        </Link>
        <section className='flex gap-6 w-full justify-between'>
          <div className='flex flex-col justify-evenly'>
            <p className='font-medium'>Disponible</p>
            <p className='text-2xl font-medium'>{user ? formatMoney(user.account.balance) : 'Cargando...'}</p>
            <Link to='/MovementsHistory' className='text-green-500 font-medium'>Historial de movimientos</Link>
          </div>
          <div className='flex flex-col pt-4 gap-4'>
            <ActionButton info='Depositar' option='option1' link='/VirtualCashier?action=deposit' />
            <ActionButton info='Transferir' option='option2' link='/Transfer' />
            <ActionButton info='Extraer' option='option3' link='/VirtualCashier?action=withdraw' />
          </div>
        </section>
        <CardRequest />
        <section className='w-full mt-8'>
          <QuickLinks />
        </section>
      </div>
      <div className='hidden xl:w-[68.8%] xl:flex'>
        <MovementsHistory />
      </div>
    </>
  )
}

export default DashboardUserInfo
