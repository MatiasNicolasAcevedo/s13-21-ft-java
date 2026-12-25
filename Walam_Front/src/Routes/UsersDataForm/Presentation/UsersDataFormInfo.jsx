import { Link, useNavigate } from 'react-router'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { CountrySelect, FormButton, FormError, FormInput } from '../../../components'
import { FaArrowLeft } from 'react-icons/fa'
import { GoPencil } from 'react-icons/go'
import { useState } from 'react'
import { useUser } from '../../../Context/useUser'
import { updateProfile } from '../../../services/wallet'

export default function UsersDataFormInfo () {
  const navigate = useNavigate()
  const { user, error: loadError, refresh } = useUser()
  const [error, setError] = useState('')

  if (!user) {
    return loadError ? <FormError>{loadError}</FormError> : <p className='text-xl pt-4'>Cargando información...</p>
  }

  const initialValues = {
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    noIdentidad: user.noIdentidad ?? '',
    birthday: user.birthday?.slice(0, 10) ?? '',
    phone: user.phone ?? '',
    country: user.country ?? ''
  }

  const validationSchema = Yup.object().shape({
    firstName: Yup.string().min(2, 'Usá entre 2 y 25 caracteres.').max(25, 'Usá entre 2 y 25 caracteres.').required('Ingresá tu nombre.'),
    lastName: Yup.string().min(2, 'Usá entre 2 y 20 caracteres.').max(20, 'Usá entre 2 y 20 caracteres.').required('Ingresá tu apellido.'),
    birthday: Yup.date().max(new Date(), 'La fecha de nacimiento tiene que ser anterior a hoy.').required('Ingresá tu fecha de nacimiento.'),
    phone: Yup.string().matches(/^\d{6,12}$/, 'Escribí el teléfono solo con números, entre 6 y 12.').required('Ingresá tu teléfono.'),
    country: Yup.string().required('Elegí tu país.'),
    noIdentidad: Yup.string().matches(/^\d{6,15}$/, 'Escribí el documento solo con números, entre 6 y 15.').required('Ingresá tu documento.')
  })

  const handleSubmit = async (values, { setErrors }) => {
    setError('')
    try {
      await updateProfile(values)
      await refresh()
      navigate('/DashboardUser')
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  return (
    <section className='text-white rounded-xl xl:max-h-[550px] overflow-auto py-2'>
      <div className='flex items-center gap-3 self-start p-2'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h2 className='text-xl font-semibold'>Perfil</h2>
      </div>
      <div className='w-full flex flex-col h-full overflow-y-auto'>
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          validationSchema={validationSchema}
        >
          {({ errors, values, isSubmitting }) => (
            <Form className='rounded-sm flex flex-col justify-between px-6'>
              <div>
                <div className='flex items-center gap-2'>
                  <FormInput name='Nombres' type='text' placeholder='Juan Martin' errors={errors} id='firstName' value={values.firstName} />
                  <GoPencil className='bg-linear-to-b from-[#3BC53F] to-[#B2FA5B] h-8 w-8 p-1 rounded-xl' />
                </div>
                <div className='flex items-center gap-2'>
                  <FormInput name='Apellidos' type='text' placeholder='López López' errors={errors} id='lastName' value={values.lastName} />
                  <GoPencil className='bg-linear-to-b from-[#3BC53F] to-[#B2FA5B] h-8 w-8 p-1 rounded-xl' />
                </div>
                <div className='flex items-center gap-2'>
                  <FormInput name='Número de Documento de Identidad' type='tel' placeholder='0000000000' errors={errors} id='noIdentidad' value={values.noIdentidad} />
                  <GoPencil className='bg-linear-to-b from-[#3BC53F] to-[#B2FA5B] h-8 w-8 p-1 rounded-xl' />
                </div>
                <div className='flex items-center gap-2'>
                  <FormInput name='Teléfono' type='tel' placeholder='1122334455' errors={errors} id='phone' value={values.phone} />
                  <GoPencil className='bg-linear-to-b from-[#3BC53F] to-[#B2FA5B] h-8 w-8 p-1 rounded-xl' />
                </div>
                <div className='flex items-center gap-2'>
                  <FormInput name='Fecha de Nacimiento' type='date' placeholder='00 ENE 0000' errors={errors} id='birthday' value={values.birthday} />
                  <GoPencil className='bg-linear-to-b from-[#3BC53F] to-[#B2FA5B] h-8 w-8 p-1 rounded-xl' />
                </div>
                <div className='flex items-center gap-2'>
                  <CountrySelect name='Pais' errors={errors} id='country' />
                  <GoPencil className='bg-linear-to-b from-[#3BC53F] to-[#B2FA5B] h-8 w-8 p-1 rounded-xl' />
                </div>
              </div>
              <div className='flex flex-col items-center pb-3'>
                <FormError>{error}</FormError>
                <FormButton text='Guardar datos' disabled={isSubmitting} />
                <Link to='/DashboardUser' className='m-3 mb-16'>Cancelar</Link>
              </div>
            </Form>
          )}
        </Formik>
      </div>

    </section>
  )
}
