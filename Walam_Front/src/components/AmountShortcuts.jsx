import { useFormikContext } from 'formik'
import { formatAmount } from '../utils/amount'
import Button from './Button'

/** Botones que completan el `AmountField` del mismo formulario. */
export default function AmountShortcuts ({ amounts }) {
  const { setFieldValue } = useFormikContext()
  return (
    <div className='flex flex-wrap gap-2'>
      {amounts.map(String).map(formatAmount).map((amount) => (
        <Button key={amount} variant='secondary' className='text-sm' onClick={() => setFieldValue('amount', amount)}>$ {amount}</Button>
      ))}
    </div>
  )
}
