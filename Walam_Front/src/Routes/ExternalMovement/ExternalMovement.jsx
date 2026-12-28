import { useState } from 'react'
import { Form, Formik } from 'formik'
import { useNavigate } from 'react-router'
import * as Yup from 'yup'
import AmountField from '../../components/AmountField'
import AmountShortcuts from '../../components/AmountShortcuts'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import { LoadError, Loading } from '../../components/States'
import TextField from '../../components/TextField'
import { useUser } from '../../Context/useUser'
import { topUp, withdraw } from '../../services/wallet'
import { actionLabel, amountRule, parseAmount } from '../../utils/amount'
import { formatMoney } from '../../utils/format'

const KINDS = {
  topUp: {
    title: 'Cargar dinero',
    entity: 'Desde',
    entities: ['Banco del Puerto', 'Banco del Litoral', 'Billetera Andina'],
    verb: 'Cargar',
    operate: topUp
  },
  withdraw: {
    title: 'Retirar dinero',
    entity: 'Hacia',
    entities: ['Banco del Puerto', 'Banco del Litoral', 'Cajero Banco del Puerto'],
    verb: 'Retirar',
    operate: withdraw
  }
}
const SHORTCUTS = [10000, 50000, 100000]

/** Carga o retiro contra una entidad simulada. `kind`: `topUp` o `withdraw`. */
export default function ExternalMovement ({ kind }) {
  const { title, entity, entities, verb, operate } = KINDS[kind]
  const { user, error: loadError, refresh } = useUser()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [unconfirmed, setUnconfirmed] = useState()
  const balance = user?.account.balance

  const submit = async (values, { setErrors }) => {
    setError('')
    try {
      const { receipt } = await operate(parseAmount(values.amount), values.entity)
      navigate(`/actividad/${receipt}`, { replace: true, state: { done: true } })
    } catch (failure) {
      // Pudo hacerse igual, o el saldo cambió en otro lado.
      refresh()
      setUnconfirmed(failure.unconfirmed && parseAmount(values.amount))
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  return (
    <Page title={title} back='/inicio'>
      {loadError && !user && <LoadError onRetry={refresh}>{loadError}</LoadError>}
      {!user && !loadError && <Loading />}
      {user && (
        <Panel>
          <Formik
            initialValues={{ entity: entities[0], amount: '' }}
            validationSchema={Yup.object({ amount: amountRule(kind === 'withdraw' ? balance : undefined, unconfirmed) })}
            onSubmit={submit}
          >
            {({ values, isSubmitting }) => (
              <Form noValidate className='flex flex-col gap-5'>
                <TextField name='entity' label={entity} options={entities.map((name) => [name, name])} hint='Es una simulación: no se conecta con ningún banco.' />
                <AmountField hint={`Tenés ${formatMoney(balance)} disponibles.`} />
                <AmountShortcuts amounts={SHORTCUTS} />
                <Notice>{error}</Notice>
                <Button type='submit' busy={isSubmitting}>{actionLabel(verb, values.amount)}</Button>
              </Form>
            )}
          </Formik>
        </Panel>
      )}
    </Page>
  )
}
