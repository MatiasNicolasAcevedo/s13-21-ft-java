import { FaUserCircle } from 'react-icons/fa'
import { IoIosArrowRoundForward } from 'react-icons/io'
import { Link } from 'react-router'
import { useUser } from '../../Context/useUser'
import { formatMoney } from '../../utils/format'
import ActionButton from '../ActionButton/ActionButton'
import CardRequest from '../CardRequest/CardRequest'
import FormError from '../FormError/FormError'
import QuickLinks from '../QuickLinks/QuickLinks'

const DashboardDesktop = () => {
  const { user, error } = useUser()

  return (
    <div className='hidden w-[500px] h-[90%] xl:flex flex-col items-center'>
      <FormError>{error}</FormError>
      <div className='border rounded-xl px-5 py-10 bg-DashboardDesktop shadow-md outline-1 border-neutral-700 w-full'>
        <Link to='/UsersDataForm' className='flex gap-6 items-center'>
          <FaUserCircle className='text-4xl' />
          <span className='text-2xl grow'>Hola, {user?.username}</span>
          <IoIosArrowRoundForward className='text-[40px]' />
        </Link>
        <section className='flex flex-col gap-6'>
          <div>
            <p className='font-medium'>Disponible</p>
            <p className='text-2xl font-medium'>{user ? formatMoney(user.account.balance) : 'Cargando...'}</p>
          </div>
          <div className='flex justify-evenly pt-2 gap-4'>
            <ActionButton info='Depositar' option='option1' link='/VirtualCashier?action=deposit' />
            <ActionButton info='Transferir' option='option2' link='/Transfer' />
            <ActionButton info='Extraer' option='option3' link='/VirtualCashier?action=withdraw' />
          </div>
        </section>
      </div>
      <CardRequest />
      <section className='w-full mt-8 border rounded-xl px-5 py-6 bg-DashboardDesktop shadow-md outline-1 border-neutral-700'>
        <QuickLinks />
      </section>
    </div>
  )
}

export default DashboardDesktop
