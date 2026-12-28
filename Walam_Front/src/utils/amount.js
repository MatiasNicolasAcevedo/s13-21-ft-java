import * as Yup from 'yup'
import { formatMoney } from './format'

/** Máximo por operación, el mismo que controla el back. */
const MAX_AMOUNT = 10_000_000

const plain = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

/**
 * Importe escrito a mano: `12.500,50`, `12500,5` o `100.50`. El punto separa miles si deja grupos de tres;
 * si no, son los centavos. Devuelve `NaN` si no se entiende o tiene más de dos decimales.
 */
export const parseAmount = (text) => {
  const typed = text.replace(/[\s$]/g, '')
  const grouped = /^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(typed)
  const normal = grouped ? typed.replaceAll('.', '').replace(',', '.') : typed.replace(',', '.')
  return /^\d+(\.\d{1,2})?$/.test(normal) ? Number(normal) : NaN
}

/** `12500.5` → `12.500,50`. Lo que no se entiende queda como está. */
export const formatAmount = (text) => {
  const amount = parseAmount(text)
  if (Number.isNaN(amount)) return text
  return Number.isInteger(amount) ? plain.format(amount) : formatMoney(amount).replace(/[^\d.,]/g, '')
}

/**
 * `12.500,50` → `12500,50`, para escribir. Sin puntos de miles, borrar un dígito no cambia qué se entiende:
 * «100.000» menos un cero sería «100.00», cien pesos.
 */
export const plainAmount = (text) => {
  const amount = parseAmount(text)
  if (Number.isNaN(amount)) return text
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace('.', ',')
}

const problemWith = (text, balance, unconfirmed) => {
  const amount = parseAmount(text)
  if (Number.isNaN(amount)) return 'Escribí el importe con números y hasta dos decimales, por ejemplo 12.500,50.'
  if (amount === 0) return 'El importe tiene que ser mayor que cero.'
  if (amount > MAX_AMOUNT) return `El importe máximo por operación es ${formatMoney(MAX_AMOUNT)}.`
  if (amount > balance && amount !== unconfirmed) return `Tu saldo no alcanza: tenés ${formatMoney(balance)}.`
}

/** Botón con el importe ya escrito, si se entiende: «Cargar $ 5.000,00». */
export const actionLabel = (verb, text) => {
  const amount = parseAmount(text)
  return amount > 0 ? `${verb} ${formatMoney(amount)}` : verb
}

/** Concepto de una transferencia o un cobro. */
export const NOTE_RULE = Yup.string().max(80, 'Usá hasta 80 caracteres.')

/**
 * Regla de Yup para un importe. Con `balance`, además no puede superarlo, salvo que sea `unconfirmed`: el de un
 * intento que quedó sin respuesta y quizás ya se descontó.
 */
export const amountRule = (balance = Infinity, unconfirmed) => Yup.string()
  .required('Ingresá un importe.')
  .test('amount', (text, context) => {
    const message = text && problemWith(text, balance, unconfirmed)
    return message ? context.createError({ message }) : true
  })
