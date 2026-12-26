import { formatAmount, plainAmount } from '../utils/amount'
import TextField from './TextField'

/** Importe en pesos, con centavos. Se lee con `parseAmount` y se valida con `amountRule`. */
export default function AmountField ({ label = 'Importe', ...props }) {
  return <TextField name='amount' label={label} inputMode='decimal' placeholder='0,00' autoComplete='off' format={formatAmount} unformat={plainAmount} big {...props} />
}
