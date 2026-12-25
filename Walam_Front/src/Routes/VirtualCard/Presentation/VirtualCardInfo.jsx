import { useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa'
import { Link } from 'react-router'
import { CardRequest, FormError } from '../../../components'
import { useUser } from '../../../Context/useUser'

const VirtualCardInfo = () => {
  const { user, error } = useUser()
  const [isVisible, setIsVisible] = useState(false)
  const card = user?.card

  const field = (label, value, hidden) => (
    <div>
      <dt className='text-xs'>{label}</dt>
      <dd className='text-lg'>{isVisible ? value : hidden}</dd>
    </div>
  )

  return (
    <div className='w-full px-8 flex flex-col'>
      <div className='flex items-center gap-3 self-start py-8'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Tarjeta virtual</h1>
      </div>
      <FormError>{error}</FormError>
      {!user && !error && <p className='text-xl'>Cargando información...</p>}
      {user && !card && <CardRequest />}
      {card && (
        <section className='w-full py-2 flex flex-col items-center text-neutral-900 font-semibold'>
          <dl className='bg-no-repeat bg-[length:100%] w-[380px] max-w-full px-5 pt-[62px] pb-2 leading-tight' style={{ backgroundImage: 'url("/img/Card.png")' }}>
            {field('Número de tarjeta', card.cardNumber, '**** **** **** ****')}
            <div className='flex justify-between py-2'>
              {field('Vencimiento', card.expirationDate, '****-**-**')}
              {field('Código de seguridad', card.cvv, '***')}
            </div>
            {field('Titular', card.cardHolder, '****** ******')}
          </dl>
          <button type='button' onClick={() => setIsVisible(!isVisible)} className='border border-black h-[46px] w-[350px] max-w-full px-3 rounded-xl bg-neutral-900 text-white font-normal'>
            {isVisible ? 'Ocultar datos' : 'Ver datos'}
          </button>
        </section>
      )}
    </div>
  )
}

export default VirtualCardInfo
