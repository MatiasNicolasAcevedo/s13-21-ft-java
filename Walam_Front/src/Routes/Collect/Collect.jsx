import { useState } from 'react'
import { Form, Formik } from 'formik'
import { useNavigate } from 'react-router'
import * as Yup from 'yup'
import AmountField from '../../components/AmountField'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import TextField from '../../components/TextField'
import { createPaymentRequest } from '../../services/wallet'
import { amountRule, NOTE_RULE, parseAmount } from '../../utils/amount'

const schema = Yup.object({ amount: amountRule(), note: NOTE_RULE })

/** Importe y concepto de un cobro. Al crearlo se muestra su QR. */
export default function Collect () {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const submit = async ({ amount, note }, { setErrors }) => {
    setError('')
    try {
      const { code } = await createPaymentRequest(parseAmount(amount), note.trim() || undefined)
      navigate(`/cobrar/${code}`)
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  return (
    <Page title='Cobrar con QR'>
      <Panel>
        <Formik initialValues={{ amount: '', note: '' }} validationSchema={schema} onSubmit={submit}>
          {({ isSubmitting }) => (
            <Form noValidate className='flex flex-col gap-5'>
              <AmountField />
              <TextField name='note' label='Concepto (opcional)' hint='Lo ve quien te paga.' autoComplete='off' />
              <Notice>{error}</Notice>
              <Button type='submit' busy={isSubmitting}>Generar QR</Button>
            </Form>
          )}
        </Formik>
      </Panel>
    </Page>
  )
}
