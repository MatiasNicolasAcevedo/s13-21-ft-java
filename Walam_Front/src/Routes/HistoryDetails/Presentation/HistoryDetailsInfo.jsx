import { useEffect, useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa'
import { Link, useParams } from 'react-router'
import { FormError } from '../../../components'
import { getMovement } from '../../../services/wallet'
import { formatDateTime, formatMoney } from '../../../utils/format'
import { describeMovement } from '../../../utils/movements'

export default function HistoryDetailsInfo () {
  const { receipt } = useParams()
  const [result, setResult] = useState({})

  useEffect(() => {
    let current = true
    getMovement(receipt).then(
      (movement) => current && setResult({ movement }),
      (failure) => current && setResult({ error: failure.message })
    )
    return () => { current = false }
  }, [receipt])

  const { movement, error } = result
  return (
    <div className='flex flex-col px-8'>
      <div className='flex items-center gap-3'>
        <Link to='/MovementsHistory' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Detalles del movimiento</h1>
      </div>
      <FormError>{error}</FormError>
      {movement && (
        <div className='rounded-2xl my-6 p-6 flex flex-col items-center border bg-zinc-800 border-neutral-700'>
          <h2 className='font-medium pb-3 border-b w-[300px] max-w-full text-center'>{describeMovement(movement)}</h2>
          <p className='font-bold text-3xl py-4'>{formatMoney(movement.amount)}</p>
          {movement.note && <p className='pb-4 text-center wrap-anywhere max-w-full'>{movement.note}</p>}
          <p className='pt-3 border-t w-[300px] max-w-full text-center'>{formatDateTime(movement.createdAt)}</p>
          <p className='pt-3 text-sm'>Comprobante {movement.receipt}</p>
        </div>
      )}
    </div>
  )
}
