import { useState } from 'react'
import { LuEye, LuEyeOff, LuPause, LuPlay } from 'react-icons/lu'
import Button from '../../components/Button'
import Logo from '../../components/Logo'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Ridges from '../../components/Ridges'
import { Empty } from '../../components/States'
import UserGate from '../../components/UserGate'
import { useUser } from '../../Context/useUser'
import { getCardSecrets, requestCard, setCardActive } from '../../services/wallet'

const groupDigits = (number) => number.replace(/(.{4})(?=.)/g, '$1 ')

const Data = ({ label, className = '', children }) => (
  <div className={className}>
    <dt className='text-xs text-monte'>{label}</dt>
    <dd className='font-semibold tabular-nums wrap-anywhere'>{children}</dd>
  </div>
)

function CardFace ({ card, secrets }) {
  return (
    <section aria-label='Tu tarjeta' className={`relative flex min-h-56 flex-col justify-between gap-4 overflow-hidden rounded-card bg-[#e6f3da] p-5 pb-20 ${card.active ? '' : 'grayscale'}`}>
      <Ridges className='absolute inset-x-0 bottom-0 h-16 w-full' />
      <div className='flex items-center justify-between'>
        <span className='text-monte'><Logo /></span>
        <span className='rounded-full bg-surface px-3 py-1 text-sm font-semibold'>{card.active ? 'Activa' : 'Pausada'}</span>
      </div>
      <dl className='grid grid-cols-[1fr_auto] gap-x-4 gap-y-3'>
        <div className='col-span-2'>
          <dt className='sr-only'>Número</dt>
          <dd className='font-display text-xl font-semibold tabular-nums sm:text-2xl'>{secrets ? groupDigits(secrets.number) : `•••• •••• •••• ${card.lastDigits}`}</dd>
        </div>
        <Data label='Titular'>{card.holder}</Data>
        <div className='flex gap-4'>
          <Data label='Vence'>{card.expiration.split('-').reverse().join('/')}</Data>
          <Data label='Código'>{secrets?.cvv ?? '•••'}</Data>
        </div>
      </dl>
    </section>
  )
}

function CardActions ({ card }) {
  const { setCard } = useUser()
  const [secrets, setSecrets] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  const run = async (name, action) => {
    setError('')
    setBusy(name)
    try {
      await action()
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy('')
    }
  }
  const toggleSecrets = () => secrets ? setSecrets(null) : run('secrets', async () => setSecrets(await getCardSecrets()))
  const togglePause = () => run('pause', async () => setCard(await setCardActive(!card.active)))

  return (
    <>
      <CardFace card={card} secrets={secrets} />
      {!card.active && <Notice tone='info'>Tu tarjeta está pausada. Reactivala cuando quieras: los datos no cambian.</Notice>}
      <Notice>{error}</Notice>
      <div className='flex flex-col gap-3 sm:flex-row'>
        <Button busy={busy === 'secrets'} onClick={toggleSecrets} className='grow'>
          {secrets ? <LuEyeOff aria-hidden='true' /> : <LuEye aria-hidden='true' />}{secrets ? 'Ocultar datos' : 'Ver datos'}
        </Button>
        <Button variant='secondary' busy={busy === 'pause'} onClick={togglePause} className='grow'>
          {card.active ? <LuPause aria-hidden='true' /> : <LuPlay aria-hidden='true' />}{card.active ? 'Pausar tarjeta' : 'Reactivar tarjeta'}
        </Button>
      </div>
      <p className='text-sm text-muted'>Es una tarjeta de demostración: no sirve para comprar.</p>
    </>
  )
}

function RequestCard () {
  const { setCard } = useUser()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const ask = async () => {
    setError('')
    setBusy(true)
    try {
      setCard(await requestCard())
      // El botón desaparece: sin esto, el foco se pierde.
      document.getElementById('contenido').focus({ preventScroll: true })
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <Empty title='Todavía no tenés tarjeta' text='Es virtual, de demostración, y queda lista en el momento. La podés pausar cuando quieras.'>
      <Notice>{error}</Notice>
      <Button busy={busy} onClick={ask}>Pedir mi tarjeta</Button>
    </Empty>
  )
}

/** Tarjeta virtual. El número y el código se piden solo al tocar «Ver datos». */
export default function Card () {
  return (
    <Page title='Tarjeta'>
      <UserGate>{({ card }) => card ? <CardActions card={card} /> : <RequestCard />}</UserGate>
    </Page>
  )
}
