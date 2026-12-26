import { useCallback } from 'react'
import { LuCheck } from 'react-icons/lu'
import { useLocation, useParams } from 'react-router'
import Button from '../../components/Button'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import { LoadError, Loading } from '../../components/States'
import { getMovement } from '../../services/wallet'
import { formatDateTime, formatMoney } from '../../utils/format'
import { describeMovement, TYPES } from '../../utils/movements'
import { useLoad } from '../../utils/useLoad'

const Data = ({ label, children }) => children && (
  <div className='flex flex-wrap justify-between gap-x-6 border-t border-line py-3'>
    <dt className='text-muted'>{label}</dt>
    <dd className='font-semibold wrap-anywhere'>{children}</dd>
  </div>
)

const DONE = {
  TOP_UP: 'Cargaste dinero',
  WITHDRAWAL: 'Retiraste dinero',
  TRANSFER_OUT: 'Transferiste',
  DONATION: 'Donaste',
  QR_PAYMENT: 'Pagaste'
}

/** Comprobante de un movimiento. Una operación recién hecha llega con `state.done` y también termina acá. */
export default function Receipt () {
  const { receipt } = useParams()
  const done = useLocation().state?.done
  const { data: movement, error, retry } = useLoad(useCallback(() => getMovement(receipt), [receipt]))
  const { type, income, amount, counterparty, counterpartyAlias, note, createdAt } = movement ?? {}

  return (
    <Page title={done ? 'Listo' : 'Comprobante'} back={done ? undefined : '/actividad'}>
      {error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!movement && !error && <Loading label='Cargando el comprobante…' rows={5} />}
      {movement && (
        <>
          <Panel>
            <div className='flex flex-col items-center gap-1 pt-2 pb-5 text-center'>
              {done && (
                <span className='mb-2 grid size-14 place-items-center rounded-full bg-hoja text-3xl text-white'>
                  <LuCheck aria-hidden='true' />
                </span>
              )}
              <p className='wrap-anywhere'>{done ? DONE[type] : describeMovement(movement)}</p>
              <p className='font-display text-4xl font-semibold tabular-nums'>{done ? '' : income ? '+ ' : '− '}{formatMoney(amount)}</p>
            </div>
            <dl>
              <Data label={income ? 'De' : 'Para'}>{counterparty}</Data>
              <Data label='Alias'>{counterpartyAlias}</Data>
              <Data label='Operación'>{TYPES[type].label}</Data>
              <Data label='Concepto'>{note}</Data>
              <Data label='Fecha'>{formatDateTime(createdAt)}</Data>
              <Data label='Comprobante'>{movement.receipt}</Data>
            </dl>
            <p className='border-t border-line pt-3 text-sm text-muted'>Operación de demostración con dinero ficticio.</p>
          </Panel>
          <div className='flex flex-col gap-3 sm:flex-row'>
            {done && <Button to='/inicio'>Volver al inicio</Button>}
            {done && type === 'DONATION' && <Button variant='secondary' to='/donar'>Ver mi impacto</Button>}
            {type === 'TRANSFER_OUT' && (
              <Button variant='secondary' to='/transferir' state={{ step: 'importe', recipient: { name: counterparty, alias: counterpartyAlias } }}>
                Transferir de nuevo
              </Button>
            )}
          </div>
        </>
      )}
    </Page>
  )
}
