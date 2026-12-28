import { useCallback, useState } from 'react'
import { Form, Formik } from 'formik'
import { useNavigate, useParams } from 'react-router'
import * as Yup from 'yup'
import AmountField from '../../components/AmountField'
import AmountShortcuts from '../../components/AmountShortcuts'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import { Empty, LoadError, Loading } from '../../components/States'
import UserGate from '../../components/UserGate'
import { useUser } from '../../Context/useUser'
import { donate, getProjects } from '../../services/wallet'
import { actionLabel, amountRule, parseAmount } from '../../utils/amount'
import { formatMoney } from '../../utils/format'
import { useLoad } from '../../utils/useLoad'

const SHORTCUTS = [2000, 5000, 10000]

const equivalence = (text, { unitCost, unitSingular, unitPlural }) => {
  const units = Math.floor(parseAmount(text) / unitCost)
  if (!(units > 0)) return `${formatMoney(unitCost)} equivalen a un ${unitSingular}.`
  return `Equivale a ${units} ${units === 1 ? unitSingular : unitPlural}.`
}

function DonationForm ({ project, balance }) {
  const { refresh } = useUser()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [unconfirmed, setUnconfirmed] = useState()

  const submit = async ({ amount }, { setErrors }) => {
    setError('')
    try {
      const { receipt } = await donate(parseAmount(amount), project.slug)
      navigate(`/actividad/${receipt}`, { replace: true, state: { done: true } })
    } catch (failure) {
      // Pudo hacerse igual, o el saldo cambió en otro lado.
      refresh()
      setUnconfirmed(failure.unconfirmed && parseAmount(amount))
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  return (
    <Formik initialValues={{ amount: '' }} validationSchema={Yup.object({ amount: amountRule(balance, unconfirmed) })} onSubmit={submit}>
      {({ values, isSubmitting }) => (
        <Form noValidate className='flex flex-col gap-5'>
          <AmountField hint={`Tenés ${formatMoney(balance)} disponibles.`} />
          <AmountShortcuts amounts={SHORTCUTS} />
          <p className='rounded-control bg-sol/30 px-3 py-2'>{equivalence(values.amount, project)}</p>
          <Notice>{error}</Notice>
          <Button type='submit' busy={isSubmitting}>{actionLabel('Donar', values.amount)}</Button>
        </Form>
      )}
    </Formik>
  )
}

/** Donación a un proyecto. Termina en el comprobante. */
export default function DonateTo () {
  const { slug } = useParams()
  const load = useCallback(() => getProjects().then((projects) => ({ project: projects.find((project) => project.slug === slug) })), [slug])
  const { data, error, retry } = useLoad(load)
  const project = data?.project

  return (
    <Page title={project ? `Donar a ${project.name}` : 'Donar'} back='/donar'>
      {error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!data && !error && <Loading />}
      {data && !project && <Empty title='No encontramos ese proyecto'><Button to='/donar'>Ver los proyectos</Button></Empty>}
      {project && (
        <Panel>
          <p className='pb-5'>{project.description}</p>
          <UserGate>{(user) => <DonationForm project={project} balance={user.account.balance} />}</UserGate>
        </Panel>
      )}
    </Page>
  )
}
