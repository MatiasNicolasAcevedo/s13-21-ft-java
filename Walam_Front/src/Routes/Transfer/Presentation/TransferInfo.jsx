import { Link, useNavigate } from 'react-router'
import { FormError, FormInput, Modal } from '../../../components'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useState } from 'react'
import { useUser } from '../../../Context/useUser'
import { transfer } from '../../../services/wallet'
import { FaArrowLeft } from 'react-icons/fa'

export default function TransferInfo () {
  const navigate = useNavigate()
  const { refresh } = useUser()
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = async ({ to, amount, note }, { setErrors }) => {
    setError('')
    try {
      await transfer({ to, amount: Number(amount), note })
      await refresh()
      setDone(true)
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  const validationSchema = Yup.object().shape({
    to: Yup.string().required('Ingresá un alias, CVU o número de cuenta.'),
    amount: Yup.number().typeError('Ingresá un importe.').moreThan(0, 'El importe tiene que ser mayor que cero.').required('Ingresá un importe.'),
    note: Yup.string().max(80, 'Usá hasta 80 caracteres.')
  })

  return (
    <div className='flex flex-col px-8'>
      <div className='flex gap-3'>
        <Link to='/DashboardUser' className='pt-3 xl:hidden' aria-label='Volver'>
          <FaArrowLeft />
        </Link>
        <div>
          <h1 className='font-bold text-2xl'>Transferencia</h1>
        </div>
      </div>
      <Formik
        className=''
        initialValues={{ to: '', amount: '', note: '' }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, values, isSubmitting }) => (
          <Form className='rounded-sm py-6'>
            {/* Form inputs */}
            <FormInput name='Alias, CVU o número de cuenta' type='text' placeholder='sol.rio.eco' errors={errors} id='to' value={values.to} />
            <FormInput name='Importe' type='number' step='0.01' placeholder='300.00' errors={errors} id='amount' value={values.amount} />
            <FormInput name='Concepto (opcional)' type='text' placeholder='Cena del viernes' errors={errors} id='note' value={values.note} />
            {/* Submit button */}
            <div className='flex flex-col justify-center'>
              <FormError>{error}</FormError>
              <input
                type='submit'
                disabled={isSubmitting}
                className='bg-black text-white xl:bg-black xl:border-lime-400 disabled:bg-gray-400 cursor-pointer text-sm border border-gray-700 font-semibold mt-3 py-4 px-4 rounded-lg focus:outline-hidden focus:shadow-outline w-full'
                value='Transferir'
              />
              <Modal titulo='Transferencia realizada' texto='¡Operación exitosa!' isOpen={done} closeModal={() => navigate('/DashboardUser')} />
            </div>
          </Form>
        )}
      </Formik>
    </div>
  )
}
