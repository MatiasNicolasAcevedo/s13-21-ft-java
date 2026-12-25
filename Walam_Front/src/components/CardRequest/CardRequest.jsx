import { useState } from 'react'
import { Link } from 'react-router'
import cardImg from '../../assets/cardImg.png'
import { useUser } from '../../Context/useUser'
import { createCard } from '../../services/wallet'
import FormError from '../FormError/FormError'
import Modal from '../Modal/Modal'

/** Invita a pedir la tarjeta virtual o, si ya la tiene, a verla. */
export default function CardRequest () {
  const { user, refresh } = useUser()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const requestCard = async () => {
    setError('')
    setSending(true)
    try {
      await createCard()
      await refresh()
      setDone(true)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSending(false)
    }
  }

  const text = 'text-white text-lg pl-4 text-right'
  return (
    <section className='w-full mt-6 border rounded-xl p-5 bg-DashboardDesktop shadow-md outline-1 border-neutral-700'>
      <div className='flex gap-3 items-center'>
        <div className='flex flex-col items-end py-3'>
          {user?.card
            ? <Link to='/VirtualCard' className={text}>Ver tu tarjeta virtual EcoPay</Link>
            : <button type='button' className={text} disabled={sending} onClick={requestCard}>Pedí tu tarjeta virtual EcoPay</button>}
          <img src='/img/Top Estate Agent.png' alt='' className='w-[160px]' />
        </div>
        <img src={cardImg} alt='' className='rounded-3xl w-[45%] max-w-[240px]' />
      </div>
      <FormError>{error}</FormError>
      <Modal titulo='¡Tarjeta lista!' texto='Ya podés verla en «Tarjeta virtual».' isOpen={done} closeModal={() => setDone(false)} />
    </section>
  )
}
