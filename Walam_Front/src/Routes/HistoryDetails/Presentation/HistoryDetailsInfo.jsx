import { useEffect, useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa'
import { Link, useParams } from 'react-router'
import { FormError } from '../../../components'
import { getTransaction } from '../../../services/wallet'
import { formatDateTime, formatMoney } from '../../../utils/format'

const LABELS = { DEPOSIT: 'Depósito', WITHDRAW: 'Extracción o transferencia' }

export default function HistoryDetailsInfo () {
  const { id } = useParams()
  const [result, setResult] = useState({})

  useEffect(() => {
    let current = true
    getTransaction(id).then(
      (transaction) => current && setResult({ transaction }),
      (failure) => current && setResult({ error: failure.message })
    )
    return () => { current = false }
  }, [id])

  const { transaction, error } = result
  return (
    <div className='flex flex-col px-8'>
      <div className='flex items-center gap-3'>
        <Link to='/MovementsHistory' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Detalles del movimiento</h1>
      </div>
      <FormError>{error}</FormError>
      {transaction && (
        <div className='rounded-2xl my-6 p-6 flex flex-col items-center border bg-zinc-800 border-neutral-700'>
          <h2 className='font-medium pb-3 border-b w-[300px] max-w-full text-center'>{LABELS[transaction.type]}</h2>
          <p className='font-bold text-3xl py-4'>{formatMoney(transaction.amount)}</p>
          <p className='pt-3 border-t w-[300px] max-w-full text-center'>{formatDateTime(transaction.date)}</p>
        </div>
      )}
    </div>
  )
}
