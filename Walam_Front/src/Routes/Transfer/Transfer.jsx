import { useCallback, useState } from 'react'
import { Form, Formik } from 'formik'
import { LuChevronRight } from 'react-icons/lu'
import { useLocation, useNavigate } from 'react-router'
import * as Yup from 'yup'
import AmountField from '../../components/AmountField'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import { LoadError, Loading } from '../../components/States'
import TextField from '../../components/TextField'
import { useUser } from '../../Context/useUser'
import { findRecipient, getMovements, transfer } from '../../services/wallet'
import { amountRule, parseAmount } from '../../utils/amount'
import { formatMoney } from '../../utils/format'
import { useLoad } from '../../utils/useLoad'

const getRecent = () => getMovements({ type: 'TRANSFER_OUT', size: 50 }).then(({ items }) => {
  const byAlias = Map.groupBy(items, ({ counterpartyAlias }) => counterpartyAlias)
  return [...byAlias].slice(0, 5).map(([alias, [{ counterparty }]]) => ({ alias, name: counterparty }))
})

/** Personas a las que ya se les transfirió. Es una ayuda: si no carga, no se muestra nada. */
function RecentRecipients ({ onChoose }) {
  const { data } = useLoad(getRecent)
  if (!data?.length) return null
  return (
    <Panel title='Recientes'>
      <ul className='divide-y divide-line'>
        {data.map((recipient) => (
          <li key={recipient.alias}>
            <button type='button' onClick={() => onChoose(recipient)} className='flex min-h-14 w-full items-center gap-3 rounded-control px-2 text-left hover:bg-hoja-soft'>
              <Person {...recipient} />
              <LuChevronRight aria-hidden='true' className='text-muted' />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

const Person = ({ name, alias }) => (
  <>
    <span aria-hidden='true' className='grid size-10 shrink-0 place-items-center rounded-full bg-hoja-soft font-semibold text-monte'>{name[0].toUpperCase()}</span>
    <span className='min-w-0 grow'>
      <span className='block font-semibold wrap-anywhere'>{name}</span>
      <span className='block text-sm text-muted wrap-anywhere'>{alias}</span>
    </span>
  </>
)

function RecipientStep ({ onNext }) {
  const [error, setError] = useState('')

  const submit = async ({ to }) => {
    setError('')
    try {
      onNext({ recipient: await findRecipient(to.trim()) })
    } catch (failure) {
      setError(failure.message)
    }
  }

  return (
    <Page title='¿A quién le transferís?' back='/inicio'>
      <Panel>
        <Formik initialValues={{ to: '' }} validationSchema={Yup.object({ to: Yup.string().trim().required('Ingresá un alias, CVU o número de cuenta.') })} onSubmit={submit}>
          {({ isSubmitting }) => (
            <Form noValidate className='flex flex-col gap-5'>
              <TextField name='to' label='Alias, CVU o número de cuenta' hint='Por ejemplo, sol.rio.eco' maxLength={30} autoComplete='off' autoCapitalize='none' spellCheck='false' />
              <Notice>{error}</Notice>
              <Button type='submit' busy={isSubmitting}>Continuar</Button>
            </Form>
          )}
        </Formik>
      </Panel>
      <RecentRecipients onChoose={(recipient) => onNext({ recipient })} />
    </Page>
  )
}

function AmountStep ({ draft, balance, onNext }) {
  const schema = Yup.object({ amount: amountRule(balance), note: Yup.string().max(80, 'Usá hasta 80 caracteres.') })
  return (
    <Page title='¿Cuánto?' back='/transferir'>
      <Panel>
        <div className='flex items-center gap-3 pb-5'><Person {...draft.recipient} /></div>
        <Formik initialValues={{ amount: draft.amount ?? '', note: draft.note ?? '' }} validationSchema={schema} onSubmit={onNext}>
          <Form noValidate className='flex flex-col gap-5'>
            <AmountField hint={`Tenés ${formatMoney(balance)} disponibles.`} />
            <TextField name='note' label='Concepto (opcional)' autoComplete='off' />
            <Button type='submit'>Continuar</Button>
          </Form>
        </Formik>
      </Panel>
    </Page>
  )
}

function ConfirmStep ({ draft: { recipient, amount: text, note }, onDone, onFailure }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const amount = parseAmount(text)

  const confirm = async () => {
    setError('')
    setBusy(true)
    try {
      onDone(await transfer({ to: recipient.alias, amount, note: note.trim() || undefined }))
    } catch (failure) {
      // Pudo hacerse igual, o el saldo cambió en otro lado.
      onFailure()
      setError(Object.values(failure.fields)[0] ?? failure.message)
      setBusy(false)
    }
  }

  return (
    <Page title='Revisá y confirmá'>
      <Panel>
        <p className='text-muted'>Vas a transferir</p>
        <p className='pb-5 font-display text-4xl font-semibold tabular-nums'>{formatMoney(amount)}</p>
        <div className='flex items-center gap-3 border-t border-line py-4'><Person {...recipient} /></div>
        {note && <p className='border-t border-line py-4 wrap-anywhere'><span className='text-muted'>Concepto: </span>{note}</p>}
        <div className='flex flex-col gap-3'>
          <Notice>{error}</Notice>
          <Button busy={busy} onClick={confirm}>Transferir {formatMoney(amount)}</Button>
          <Button variant='secondary' to='/transferir' replace state={{ step: 'importe', recipient, amount: text, note }}>Cambiar el importe</Button>
        </div>
      </Panel>
    </Page>
  )
}

/** Destinatario, importe y confirmación. El paso va en el historial: «atrás» vuelve al anterior. */
export default function Transfer () {
  const { user, error, refresh } = useUser()
  const { state: draft } = useLocation()
  const navigate = useNavigate()

  const goTo = useCallback((step, data) => navigate('/transferir', { state: { ...data, step } }), [navigate])

  if (!draft?.step) return <RecipientStep onNext={(data) => goTo('importe', data)} />
  if (!user) {
    return <Page title='¿Cuánto?' back='/transferir'>{error ? <LoadError onRetry={refresh}>{error}</LoadError> : <Loading />}</Page>
  }
  if (draft.step === 'importe') {
    return <AmountStep key={draft.recipient.alias} draft={draft} balance={user.account.balance} onNext={(data) => goTo('confirmar', { ...draft, ...data })} />
  }
  return (
    <ConfirmStep
      draft={draft}
      onDone={({ receipt }) => navigate(`/actividad/${receipt}`, { replace: true, state: { done: true } })}
      onFailure={refresh}
    />
  )
}
