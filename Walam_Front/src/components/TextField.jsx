import { useId, useState } from 'react'
import { useField } from 'formik'
import { LuEye, LuEyeOff } from 'react-icons/lu'

const CONTROL = 'w-full min-h-12 rounded-control border bg-surface px-3.5 text-base text-ink placeholder:text-muted'

/** Campo de un formulario de Formik, con su etiqueta, ayuda y error. */
export default function TextField ({ label, hint, type = 'text', options, ...props }) {
  const [field, { touched, error }] = useField(props.name)
  const [visible, setVisible] = useState(false)
  const id = useId()
  const failed = touched && error
  const isPassword = type === 'password'
  const control = {
    ...props,
    ...field,
    id,
    'aria-invalid': failed ? true : undefined,
    'aria-describedby': failed ? `${id}-error` : hint ? `${id}-hint` : undefined,
    className: `${CONTROL} ${failed ? 'border-danger' : 'border-muted/60'} ${isPassword ? 'pr-12' : ''}`
  }

  return (
    <div className='flex flex-col gap-1.5'>
      <label htmlFor={id} className='font-semibold'>{label}</label>
      <div className='relative'>
        {options
          ? <select {...control}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>
          : <input {...control} type={isPassword && visible ? 'text' : type} />}
        {isPassword && (
          <button
            type='button'
            aria-label='Mostrar contraseña'
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
            className='absolute inset-y-0 right-0 grid w-12 place-items-center rounded-control text-muted'
          >
            {visible ? <LuEyeOff aria-hidden='true' /> : <LuEye aria-hidden='true' />}
          </button>
        )}
      </div>
      {failed
        ? <p id={`${id}-error`} className='text-sm text-danger'>{error}</p>
        : hint && <p id={`${id}-hint`} className='text-sm text-muted'>{hint}</p>}
    </div>
  )
}
