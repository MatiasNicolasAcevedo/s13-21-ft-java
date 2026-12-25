/** Importe en pesos enteros. `value` son solo dígitos. */
export default function MoneyInput ({ label, value, onChange }) {
  return (
    <div className='flex items-center'>
      <input
        type='text'
        inputMode='numeric'
        aria-label={label}
        value={value && `$${value}`}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
        placeholder='$000'
        className='text-end py-1 w-12 sm:w-20 focus:outline-hidden bg-transparent'
      />
      <span>.00</span>
    </div>
  )
}
