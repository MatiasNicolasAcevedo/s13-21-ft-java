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

  const handleSubmit = async ({ destinyAccount, amount }, { setErrors }) => {
    setError('')
    try {
      await transfer({ destinyAccount, amount: Number(amount) })
      await refresh()
      setDone(true)
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  const validationSchema = Yup.object().shape({
    destinyAccount: Yup.string().required('Ingresá la cuenta de destino.'),
    amount: Yup.number().typeError('Ingresá un importe.').moreThan(0, 'El importe tiene que ser mayor que cero.').required('Ingresá un importe.')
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
        initialValues={{ destinyAccount: '', amount: '' }}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, values, isSubmitting }) => (
          <Form className='rounded-sm py-6'>
            {/* Form inputs */}
            <FormInput name='Cuenta de destino' type='text' placeholder='WL24247882' errors={errors} id='destinyAccount' value={values.destinyAccount} />
            <FormInput name='Importe' type='number' step='0.01' placeholder='300.00' errors={errors} id='amount' value={values.amount} />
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
