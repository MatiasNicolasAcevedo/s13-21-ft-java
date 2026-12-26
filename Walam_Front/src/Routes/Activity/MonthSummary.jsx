import { useCallback } from 'react'
import { LoadError, Loading } from '../../components/States'
import { getSummary } from '../../services/wallet'
import { formatMoney } from '../../utils/format'
import { TYPES } from '../../utils/movements'
import { useLoad } from '../../utils/useLoad'

const INCOME = ['TOP_UP', 'TRANSFER_IN', 'QR_COLLECTION']

function Breakdown ({ title, total, items, color }) {
  return (
    <section className='flex flex-col gap-2'>
      <h3 className='flex items-baseline justify-between gap-3 font-sans text-base'>
        <span>{title}</span>
        <span className='font-display text-xl tabular-nums'>{formatMoney(total)}</span>
      </h3>
      <ul className='flex flex-col gap-2 text-sm'>
        {items.map(({ type, total: amount }) => (
          <li key={type}>
            <span className='flex justify-between gap-3'>
              <span>{TYPES[type].plural}</span>
              <span className='tabular-nums'>{formatMoney(amount)}</span>
            </span>
            <span aria-hidden='true' className='mt-1 block h-2 overflow-hidden rounded-full bg-line/60'>
              <span className={`block h-full rounded-full ${type === 'DONATION' ? 'bg-sol' : color}`} style={{ width: `${Math.max(2, amount / total * 100)}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Cuánto entró, cuánto salió y en qué, en un mes (`2026-12`). */
export default function MonthSummary ({ month }) {
  const { data, error, retry } = useLoad(useCallback(() => getSummary(month), [month]))

  if (error) return <LoadError onRetry={retry}>{error}</LoadError>
  if (!data) return <Loading label='Cargando el resumen…' rows={2} />
  if (data.byType.length === 0) return <p className='py-2 text-muted'>No hubo movimientos en este mes.</p>

  const byAmount = data.byType.toSorted((a, b) => b.total - a.total)
  return (
    <div className='flex flex-col gap-6 pt-3'>
      <Breakdown title='Entró' total={data.income} items={byAmount.filter(({ type }) => INCOME.includes(type))} color='bg-hoja' />
      <Breakdown title='Salió' total={data.expense} items={byAmount.filter(({ type }) => !INCOME.includes(type))} color='bg-monte' />
    </div>
  )
}
