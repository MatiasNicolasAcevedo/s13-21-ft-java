import { useEffect, useState } from 'react'
import { BsArrowDownSquareFill, BsArrowUpSquareFill } from 'react-icons/bs'
import { Link } from 'react-router'
import { getMovements } from '../../services/wallet'
import { formatMoney } from '../../utils/format'
import { describeMovement } from '../../utils/movements'
import FormError from '../FormError/FormError'

const TYPING_PAUSE = 300

/** Movimientos del más nuevo al más viejo, por páginas. */
export default function HistoryItem ({ searchTerm }) {
  // Un objeto: pedir de nuevo la página que falló también cuenta como un cambio.
  const [wanted, setWanted] = useState({ page: 0 })
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const { page } = wanted
    let current = true
    const timer = setTimeout(() => {
      getMovements({ q: searchTerm, page }).then(
        (next) => {
          if (!current) return
          setError('')
          setResult((previous) => page === 0 ? next : { ...next, items: [...previous.items, ...next.items] })
        },
        (failure) => current && setError(failure.message)
      )
    }, searchTerm && page === 0 ? TYPING_PAUSE : 0)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [searchTerm, wanted])

  if (error && !result) return <FormError>{error}</FormError>
  if (!result) return <p className='text-lg p-2'>Cargando información...</p>
  if (result.items.length === 0) {
    return <p className='py-4'>{searchTerm ? 'No hay movimientos con esa búsqueda.' : 'Todavía no hay movimientos.'}</p>
  }

  return (
    <>
      <ul className='w-full py-2'>
        {result.items.map((movement) => {
          const { receipt, income, amount } = movement
          const Icon = income ? BsArrowUpSquareFill : BsArrowDownSquareFill
          const color = income ? 'text-green-500' : 'text-red-500'
          return (
            <li key={receipt}>
              <Link to={`/HistoryDetails/${receipt}`} className='flex justify-between items-center gap-3 py-1'>
                <span className='grow min-w-0 break-words'>{describeMovement(movement)}</span>
                <Icon className={`shrink-0 ${color}`} />
                <span className={color}>{formatMoney(amount)}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <FormError>{error}</FormError>
      {result.page + 1 < result.totalPages &&
        <button type='button' className='py-3 text-green-500 font-medium' onClick={() => setWanted({ page: result.page + 1 })}>Ver más</button>}
    </>
  )
}
