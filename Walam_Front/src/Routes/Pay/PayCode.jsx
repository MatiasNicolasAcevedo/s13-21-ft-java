import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import Person from '../../components/Person'
import { Empty, LoadError, Loading } from '../../components/States'
import UserGate from '../../components/UserGate'
import { useUser } from '../../Context/useUser'
import { getPaymentRequest, payRequest } from '../../services/wallet'
import { formatMoney, formatTime } from '../../utils/format'
import { useLoad } from '../../utils/useLoad'

const CLOSED = {
  PAID: ['Este cobro ya se pagó', 'Un código se puede pagar una sola vez.'],
  EXPIRED: ['Este código venció', 'Pedile a quien te cobra que genere uno nuevo.']
}

function Confirm ({ request: { code, amount, note, to, expiresAt }, balance }) {
  const { refresh } = useUser()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [closed, setClosed] = useState(false)
  // Un pago sin respuesta quizás ya se descontó: el saldo de ahora no impide reintentarlo.
  const enough = balance >= amount || unconfirmed

  const pay = async () => {
    setError('')
    setBusy(true)
    try {
      const { receipt } = await payRequest(code)
      navigate(`/actividad/${receipt}`, { replace: true, state: { done: true } })
    } catch (failure) {
      // Pudo hacerse igual, o el saldo cambió en otro lado.
      refresh()
      setError(failure.message)
      setUnconfirmed(failure.unconfirmed)
      setClosed(failure.status === 409)
      setBusy(false)
    }
  }

  return (
    <Panel>
      <p className='text-muted'>Vas a pagar</p>
      <p className='pb-5 font-display text-4xl font-semibold tabular-nums'>{formatMoney(amount)}</p>
      <div className='flex items-center gap-3 border-t border-line py-4'><Person {...to} /></div>
      {note && <p className='border-t border-line py-4 wrap-anywhere'><span className='text-muted'>Concepto: </span>{note}</p>}
      <p className='border-t border-line py-4 text-sm text-muted'>Tenés {formatMoney(balance)} disponibles. El código vence a las {formatTime(expiresAt)}.</p>
      <div className='flex flex-col gap-3'>
        <Notice>{error || (!enough && 'Tu saldo no alcanza para este pago. Cargá dinero y volvé a abrir el enlace.')}</Notice>
        {closed && <Button to='/inicio'>Volver al inicio</Button>}
        {!closed && enough && <Button busy={busy} onClick={pay}>Pagar {formatMoney(amount)}</Button>}
        {!closed && !enough && <Button to='/cargar'>Cargar dinero</Button>}
      </div>
    </Panel>
  )
}

/** Cobro de otra persona, abierto desde su QR o su enlace. */
export default function PayCode () {
  const code = useParams().code.toUpperCase()
  const { data: request, error, retry } = useLoad(useCallback(() => getPaymentRequest(code), [code]))
  const [title, text] = CLOSED[request?.status] ?? []

  return (
    <Page title='Pagar con QR' back='/pagar'>
      {error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!request && !error && <Loading />}
      {request?.mine && <Empty title='Este cobro es tuyo' text='Lo tiene que pagar otra persona.'><Button to={`/cobrar/${code}`}>Ver el QR</Button></Empty>}
      {request && !request.mine && title && <Empty title={title} text={text}><Button to='/inicio'>Volver al inicio</Button></Empty>}
      {request && !request.mine && !title && <UserGate>{(user) => <Confirm request={request} balance={user.account.balance} />}</UserGate>}
    </Page>
  )
}
