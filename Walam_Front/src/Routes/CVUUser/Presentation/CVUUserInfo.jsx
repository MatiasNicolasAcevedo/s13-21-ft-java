import { FaArrowLeft } from 'react-icons/fa'
import { Link } from 'react-router'
import { FormError } from '../../../components'
import { useUser } from '../../../Context/useUser'

export default function CVUUserInfo () {
  const { user, error } = useUser()
  const data = [['CVU', user?.account.cvu], ['Alias', user?.alias], ['Número de cuenta', user?.account.numberAccount]]

  return (
    <div className='flex flex-col px-8'>
      <div className='flex items-center gap-3 pl-4 xl:pl-0'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>CVU y alias</h1>
      </div>
      <FormError>{error}</FormError>
      <dl className='rounded-2xl my-6 p-6 flex flex-col items-center gap-2 border bg-zinc-800 border-neutral-700'>
        {data.map(([label, value]) => (
          <div key={label} className='text-center w-[300px] max-w-full border-b last:border-b-0 py-3'>
            <dt className='font-bold text-xl'>{label}</dt>
            <dd>{value ?? 'Cargando...'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
