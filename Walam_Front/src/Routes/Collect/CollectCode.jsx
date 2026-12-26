import { useCallback, useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { LuCheck } from 'react-icons/lu'
import { useHref, useParams } from 'react-router'
import Button from '../../components/Button'
import CopyButton from '../../components/CopyButton'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import { Empty, LoadError, Loading } from '../../components/States'
import { useUser } from '../../Context/useUser'
import { getPaymentRequest } from '../../services/wallet'
import { formatMoney, formatTime } from '../../utils/format'
import { useLoad } from '../../utils/useLoad'

const CHECK_EVERY = 3000

/** Un cobro que, mientras está pendiente, se vuelve a consultar solo. */
function usePaymentRequest (code) {
  const { data, error, retry } = useLoad(useCallback(() => getPaymentRequest(code), [code]))
  const [latest, setLatest] = useState(null)
  const request = latest?.code === code ? latest : data
  const pending = request?.status === 'PENDING'

  useEffect(() => {
    if (!pending) return
    // Si una consulta falla, la próxima lo resuelve.
    const timer = setInterval(() => getPaymentRequest(code).then(setLatest, () => {}), CHECK_EVERY)
    return () => clearInterval(timer)
  }, [code, pending])

  return { request, error, retry }
}

function Pending ({ code, amount, note, expiresAt }) {
  const link = new URL(useHref(`/pagar/${code}`), window.location.origin).href
  return (
    <Panel>
      <div className='flex flex-col items-center gap-4 text-center'>
        <div>
          <p className='font-display text-4xl font-semibold tabular-nums'>{formatMoney(amount)}</p>
          {note && <p className='wrap-anywhere'>{note}</p>}
        </div>
        <QRCodeSVG value={link} title={`Código QR para pagar ${formatMoney(amount)}`} role='img' size={240} marginSize={2} fgColor='#0e4a34' className='h-auto w-full max-w-60' />
        <p>Código <strong className='tabular-nums'>{code}</strong></p>
        <p role='status' className='text-muted'>Esperando el pago. Vence a las {formatTime(expiresAt)}.</p>
        <CopyButton text={link} label='Copiar enlace' />
      </div>
    </Panel>
  )
}

function Paid ({ amount }) {
  const { refresh } = useUser()
  useEffect(() => {
    refresh()
  }, [refresh])
  return (
    <Panel>
      <div role='status' className='flex flex-col items-center gap-1 py-4 text-center'>
        <span className='mb-2 grid size-14 place-items-center rounded-full bg-hoja text-3xl text-white'><LuCheck aria-hidden='true' /></span>
        <p>Te pagaron</p>
        <p className='font-display text-4xl font-semibold tabular-nums'>{formatMoney(amount)}</p>
      </div>
      <div className='flex flex-col gap-3 sm:flex-row sm:justify-center'>
        <Button to='/inicio'>Volver al inicio</Button>
        <Button to='/cobrar' variant='secondary'>Cobrar de nuevo</Button>
      </div>
    </Panel>
  )
}

/** QR de un cobro propio. Avisa solo cuando lo pagan o vence. */
export default function CollectCode () {
  const { code } = useParams()
  const { request, error, retry } = usePaymentRequest(code)

  return (
    <Page title='Tu cobro' back='/cobrar'>
      {!request && error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!request && !error && <Loading />}
      {request && !request.mine && <Empty title='Este cobro es de otra persona'><Button to={`/pagar/${code}`}>Ver para pagarlo</Button></Empty>}
      {request?.mine && request.status === 'PENDING' && <Pending {...request} />}
      {request?.mine && request.status === 'PAID' && <Paid {...request} />}
      {request?.mine && request.status === 'EXPIRED' && (
        <Empty title='Este código venció' text='Nadie lo pagó a tiempo. Generá uno nuevo.'><Button to='/cobrar'>Generar otro</Button></Empty>
      )}
    </Page>
  )
}
