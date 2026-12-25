import { Link, useNavigate } from 'react-router'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { FormButton, FormError, FormInput, PasswordInput } from '../../../components'
import { FaArrowLeft } from 'react-icons/fa'
import { useState } from 'react'
import { register } from '../../../services/wallet'

export default function Register () {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showPassword2, setShowPassword2] = useState(false)

  // Validaciones
  const validationSchema = Yup.object().shape({
    username: Yup.string()
      .matches(/^[A-Za-z0-9._-]{3,20}$/, 'Usá entre 3 y 20 letras, números, puntos o guiones, sin espacios.')
      .required('Elegí un nombre de usuario.'),
    email: Yup.string().email('Revisá el correo electrónico.').required('Ingresá tu correo electrónico.'),
    password: Yup.string()
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,64}$/,
        'Usá entre 8 y 64 caracteres, con mayúscula, minúscula, número y símbolo.'
      )
      .required('Elegí una contraseña.'),
    password2: Yup.string().oneOf([Yup.ref('password')], 'Las contraseñas no coinciden.').required('Repetí la contraseña.')
  })

  const handleSubmit = async (values, { setErrors }) => {
    setError('')
    try {
      await register(values)
      navigate('/Login')
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }
  const togglePasswordVisibility2 = () => {
    setShowPassword2(!showPassword2)
  }

  const initialValues = {
    username: '',
    email: '',
    password: '',
    password2: ''
  }

  return (
    <div className='relative w-4/5 sm:w-2/3 md:w-3/5 lg:max-w-[520px]'>
      <div className='absolute inset-0 rounded-xl bg-loginColor opacity-25' />
      <div className='relative z-10 rounded-xl py-8 px-10 lg:px-20 w-full text-white flex flex-col'>
        <div className='w-[87%] xl:w-full flex justify-between py-1'>
          <Link to='/' aria-label='Volver'><FaArrowLeft /></Link>
        </div>
        <main>
          <div className='flex flex-col pt-4 xl:pt-0 pb-6'>
            <h3 className='font-medium'>Registro</h3>
            <h1 className='text-4xl'>Creá tu cuenta</h1>
          </div>
            <Formik
              initialValues={initialValues}
              onSubmit={handleSubmit}
              validationSchema={validationSchema}
            >
              {({ errors, values, isSubmitting }) => (
                <Form className='rounded-sm pt-6'>
                  <div>
                    <FormInput name='Nombre de usuario' type='text' placeholder='Tu nombre de usuario' errors={errors} id='username' value={values.username} />
                    <FormInput name='Correo electrónico' type='email' placeholder='ejemplo@gmail.com' errors={errors} id='email' value={values.email} />
                    <PasswordInput name='Contraseña' placeholder='********' errors={errors} id='password' value={values.password} showPassword={showPassword} togglePasswordVisibility={togglePasswordVisibility} />
                    <PasswordInput name='Repetir contraseña' placeholder='********' errors={errors} id='password2' value={values.password2} showPassword={showPassword2} togglePasswordVisibility={togglePasswordVisibility2} />
                  </div>
                  <div className='flex flex-col justify-center'>
                    <FormError>{error}</FormError>
                    <FormButton text='Registrarse' disabled={isSubmitting} />
                  </div>
                </Form>
              )}
            </Formik>
          <div className='flex flex-col justify-center'>
            <Link to='/Login' className='text-center pt-3 hover:text-lime-400'>Iniciar Sesión</Link>
          </div>
        </main>
      </div>
    </div>
  )
}
