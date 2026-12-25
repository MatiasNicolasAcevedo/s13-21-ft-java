import { Link, useNavigate } from 'react-router'
import { FaArrowLeft } from 'react-icons/fa'
import { FormButton, FormError, FormInput, PasswordInput } from '../../../components'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import { login } from '../../../services/wallet'

const LoginInfo = () => {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async (values) => {
    setError('')
    try {
      await login(values)
      navigate('/DashboardUser')
    } catch (failure) {
      setError(failure.message)
    }
  }

  const validationSchema = Yup.object().shape({
    // Definir la validación del esquema Yup para los campos del formulario
    username: Yup.string().required('Ingresá tu nombre de usuario.'),
    password: Yup.string().required('Ingresá tu contraseña.')
  })

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword) // Hide or show the password
  }

  const initialValues = {
    // Define initial values on the form
    username: '',
    password: ''
  }

  return (
    <div className='relative w-4/5 sm:w-2/3 md:w-3/5 lg:max-w-[520px]'>
      <div className='absolute inset-0 rounded-xl bg-loginColor opacity-25' />
      <div className='relative z-10 rounded-xl py-8 px-10 lg:px-20 w-full text-white flex flex-col'>
        <div className='w-[87%] xl:w-full flex justify-between'>
          <Link to='/' aria-label='Volver'><FaArrowLeft /></Link>
        </div>
        <main className=''>
          <div className='flex flex-col pt-4 xl:pt-0 pb-6'>
            <h3 className='font-medium'>Ingreso</h3>
            <h1 className='text-4xl w-7'>
              Bienvenido nuevamente
            </h1>
          </div>
          <Formik
            className=''
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleLogin}
          >
            {({ errors, values, isSubmitting }) => (
              <Form className='rounded-sm pt-6'>
                {/* Form inputs */}
                <FormInput name='Nombre de usuario' type='text' placeholder='Tu nombre de usuario' errors={errors} id='username' value={values.username} />
                <PasswordInput name='Contraseña' placeholder='Ingrese contraseña' id='password' value={values.password} showPassword={showPassword} togglePasswordVisibility={togglePasswordVisibility} />
                <div className='flex flex-col lg:flex-row justify-between items-center'>
                  <Link className=' text-sm font-medium text-black-900 dark:text-black-300' to='/ForgotPassword'>¿Olvidaste tu contraseña?</Link>
                </div>
                {/* Submit button */}
                <div className='flex flex-col justify-center pt-6'>
                  <FormButton text='Iniciar Sesión' disabled={isSubmitting} />
                  <FormError>{error}</FormError>
                </div>
              </Form>
            )}
          </Formik>
          <div className='flex flex-col justify-center '>
            <Link to='/Register' className='text-center pt-3 hover:text-lime-400'> Registrarse</Link>
          </div>
        </main>
      </div>
    </div>
  )
}

export default LoginInfo
