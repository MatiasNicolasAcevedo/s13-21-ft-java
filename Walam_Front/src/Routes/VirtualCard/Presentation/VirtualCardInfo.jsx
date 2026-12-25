import { useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa'
import { Link } from 'react-router'
import { CardRequest, FormError } from '../../../components'
import { useUser } from '../../../Context/useUser'
import { getCardSecrets, setCardActive } from '../../../services/wallet'

const BUTTON = 'border border-black h-[46px] w-[350px] max-w-full px-3 rounded-xl bg-neutral-900 text-white font-normal disabled:opacity-50'

const groupDigits = (number) => number.replace(/(.{4})(?=.)/g, '$1 ')

const Field = ({ label, children }) => (
  <div>
    <dt className='text-xs'>{label}</dt>
    <dd className='text-lg'>{children}</dd>
  </div>
)

const VirtualCardInfo = () => {
  const { user, error: loadError, refresh } = useUser()
  const [secrets, setSecrets] = useState(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const card = user?.card

  const send = async (action) => {
    setError('')
    setSending(true)
    try {
      await action()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSending(false)
    }
  }

  const toggleSecrets = () => secrets
    ? setSecrets(null)
    : send(async () => setSecrets(await getCardSecrets()))

  const togglePause = () => send(async () => {
    await setCardActive(!card.active)
    await refresh()
  })

  return (
    <div className='w-full px-8 flex flex-col'>
      <div className='flex items-center gap-3 self-start py-8'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Tarjeta virtual</h1>
      </div>
      <FormError>{loadError || error}</FormError>
      {!user && !loadError && <p className='text-xl'>Cargando información...</p>}
      {user && !card && <CardRequest />}
      {card && (
        <section className='w-full py-2 flex flex-col items-center gap-3 text-neutral-900 font-semibold'>
          <dl className={`bg-no-repeat bg-[length:100%] w-[380px] max-w-full px-5 pt-[62px] pb-2 leading-tight ${card.active ? '' : 'grayscale'}`} style={{ backgroundImage: 'url("/img/Card.png")' }}>
            <Field label='Número de tarjeta'>{secrets ? groupDigits(secrets.number) : `**** **** **** ${card.lastDigits}`}</Field>
            <div className='flex justify-between py-2'>
              <Field label='Vencimiento'>{card.expiration.split('-').reverse().join('/')}</Field>
              <Field label='Código de seguridad'>{secrets?.cvv ?? '***'}</Field>
            </div>
            <Field label='Titular'>{card.holder}</Field>
          </dl>
          {!card.active && <p role='status' className='text-white'>Tu tarjeta está pausada.</p>}
          <button type='button' disabled={sending} onClick={toggleSecrets} className={BUTTON}>
            {secrets ? 'Ocultar datos' : 'Ver datos'}
          </button>
          <button type='button' disabled={sending} onClick={togglePause} className={BUTTON}>
            {card.active ? 'Pausar tarjeta' : 'Reactivar tarjeta'}
          </button>
        </section>
      )}
    </div>
  )
}

export default VirtualCardInfo
