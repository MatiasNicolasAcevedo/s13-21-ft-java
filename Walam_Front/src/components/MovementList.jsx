import { Link } from 'react-router'
import { formatDay, formatMoney, formatTime, toDay } from '../utils/format'
import { describeMovement, TYPES } from '../utils/movements'

function Row ({ movement }) {
  const { receipt, type, income, amount, note, createdAt } = movement
  const { Icon } = TYPES[type]
  return (
    <li>
      <Link to={`/actividad/${receipt}`} className='flex items-center gap-3 rounded-control px-2 py-3 hover:bg-hoja-soft'>
        <span className={`grid size-10 shrink-0 place-items-center rounded-full text-lg ${type === 'DONATION' ? 'bg-sol/35 text-ink' : 'bg-hoja-soft text-monte'}`}>
          <Icon aria-hidden='true' />
        </span>
        <span className='flex min-w-0 grow flex-wrap items-center gap-x-3'>
          <span className='min-w-0 grow basis-28'>
            <span className='block font-semibold wrap-anywhere'>{describeMovement(movement)}</span>
            <span className='line-clamp-2 text-sm text-muted wrap-anywhere'>{formatTime(createdAt)}{note && ` · ${note}`}</span>
          </span>
          <span className={`ml-auto font-semibold tabular-nums ${income ? 'text-hoja' : ''}`}>
            {income ? '+' : '−'} {formatMoney(amount)}
          </span>
        </span>
      </Link>
    </li>
  )
}

/** Movimientos, ya ordenados, agrupados por día. */
export default function MovementList ({ movements, level: Heading = 'h2' }) {
  const days = Map.groupBy(movements, ({ createdAt }) => toDay(createdAt))
  return [...days].map(([day, items]) => (
    <section key={day} aria-label={formatDay(items[0].createdAt)} className='pt-3'>
      <Heading className='px-2 font-sans text-sm font-semibold text-muted'>{formatDay(items[0].createdAt)}</Heading>
      <ul>{items.map((movement) => <Row key={movement.receipt} movement={movement} />)}</ul>
    </section>
  ))
}
