import { useState } from 'react'
import { Form, Formik } from 'formik'
import { Link, useLocation } from 'react-router'
import * as Yup from 'yup'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import TextField from '../../components/TextField'
import { register } from '../../services/wallet'

const USERNAME_RULE = 'Usá entre 3 y 20 letras, números, puntos o guiones, sin espacios.'
const PASSWORD_RULE = 'Usá entre 8 y 64 caracteres, con mayúscula, minúscula, número y símbolo.'

/** Mismas reglas que `RegisterRequest` en el back. */
const schema = Yup.object({
  username: Yup.string().matches(/^[A-Za-z0-9._-]{3,20}$/, USERNAME_RULE).required('Elegí un nombre de usuario.'),
  email: Yup.string().email('Revisá el correo electrónico.').max(75, 'El correo puede tener hasta 75 caracteres.').required('Ingresá tu correo electrónico.'),
  password: Yup.string()
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,64}$/, PASSWORD_RULE)
    .required('Elegí una contraseña.')
})

/** Al guardarse la sesión, `AuthLayout` sigue al inicio. */
export default function Register () {
  const { state } = useLocation()
  const [error, setError] = useState('')

  const submit = async (values, { setErrors }) => {
    setError('')
    try {
      await register(values)
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  return (
    <>
      <title>Crear cuenta · EcoPay</title>
      <h1 className='text-4xl'>Creá tu cuenta</h1>
      <Notice>{error}</Notice>
      <Formik initialValues={{ username: '', email: '', password: '' }} validationSchema={schema} onSubmit={submit}>
        {({ isSubmitting }) => (
          <Form noValidate className='flex flex-col gap-5'>
            <TextField name='username' label='Usuario' hint={USERNAME_RULE} autoComplete='username' autoCapitalize='none' spellCheck='false' />
            <TextField name='email' label='Correo electrónico' type='email' hint='No hace falta que exista: la demo no manda correos.' autoComplete='email' />
            <TextField name='password' label='Contraseña' type='password' hint={PASSWORD_RULE} autoComplete='new-password' />
            <Button type='submit' busy={isSubmitting}>Crear cuenta</Button>
          </Form>
        )}
      </Formik>
      <p>¿Ya tenés cuenta? <Link to='/ingresar' state={state} className='font-semibold text-hoja underline underline-offset-4'>Entrá</Link></p>
    </>
  )
}
