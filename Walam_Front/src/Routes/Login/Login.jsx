import { useState } from 'react'
import { Form, Formik } from 'formik'
import { Link, useLocation } from 'react-router'
import * as Yup from 'yup'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import TextField from '../../components/TextField'
import { DEMO_ACCOUNT, login } from '../../services/wallet'

const schema = Yup.object({
  username: Yup.string().required('Ingresá tu usuario.'),
  password: Yup.string().required('Ingresá tu contraseña.')
})

/** Al guardarse la sesión, `AuthLayout` sigue a la pantalla que corresponde. */
export default function Login () {
  const { state } = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const enter = async (credentials) => {
    setError('')
    setBusy(true)
    try {
      await login(credentials)
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  return (
    <>
      <title>Entrar · EcoPay</title>
      <h1 className='text-4xl'>Entrá a tu cuenta</h1>
      {state?.expired && !error && <Notice tone='info'>Tu sesión venció. Entrá de nuevo para seguir donde estabas.</Notice>}
      <Notice>{error}</Notice>
      <Formik initialValues={{ username: '', password: '' }} validationSchema={schema} onSubmit={enter}>
        <Form noValidate className='flex flex-col gap-5'>
          <TextField name='username' label='Usuario' autoComplete='username' autoCapitalize='none' spellCheck='false' />
          <TextField name='password' label='Contraseña' type='password' autoComplete='current-password' />
          <Button type='submit' busy={busy}>Entrar</Button>
          {import.meta.env.VITE_DEMO_LOGIN === 'true' &&
            <Button variant='secondary' busy={busy} onClick={() => enter(DEMO_ACCOUNT)}>Probar con la cuenta de demo</Button>}
        </Form>
      </Formik>
      <p>¿Todavía no tenés cuenta? <Link to='/registro' state={state} className='font-semibold text-hoja underline underline-offset-4'>Creá una</Link></p>
    </>
  )
}
