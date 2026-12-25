import { BsArrowDownSquareFill, BsArrowUpSquareFill } from 'react-icons/bs'
import { Link } from 'react-router'
import { useUser } from '../../Context/useUser'
import { formatMoney } from '../../utils/format'
import FormError from '../FormError/FormError'

const LABELS = { DEPOSIT: 'Depósito realizado', WITHDRAW: 'Retiro o transferencia realizada' }

export default function HistoryItem ({ searchTerm }) {
  const { user, error } = useUser()

  if (!user) {
    return error ? <FormError>{error}</FormError> : <p className='text-lg p-2'>Cargando información...</p>
  }

  const transactions = user.account.transactions.filter(({ type }) => LABELS[type].toLowerCase().includes(searchTerm))
  if (transactions.length === 0) {
    return <p className='py-4'>{searchTerm ? 'No hay movimientos con esa búsqueda.' : 'Todavía no hay movimientos.'}</p>
  }

  return (
    <ul className='w-full py-2'>
      {transactions.map(({ id, type, amount }) => {
        const income = type === 'DEPOSIT'
        const Icon = income ? BsArrowUpSquareFill : BsArrowDownSquareFill
        const color = income ? 'text-green-500' : 'text-red-500'
        return (
          <li key={id}>
            <Link to={`/HistoryDetails/${id}`} className='flex justify-between items-center gap-3 py-1'>
              <span className='grow'>{LABELS[type]}</span>
              <Icon className={color} />
              <span className={color}>{formatMoney(amount)}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
