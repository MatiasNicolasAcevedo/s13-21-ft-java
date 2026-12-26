import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useField } from 'formik'
import { LuEye, LuEyeOff } from 'react-icons/lu'

const CONTROL = 'w-full min-h-12 rounded-control border bg-surface px-3.5 text-ink placeholder:text-muted'

/**
 * Campo de un formulario de Formik, con su etiqueta, ayuda y error. `format` acomoda lo que se ve fuera de foco;
 * `unformat`, lo que se edita y se envía.
 */
export default function TextField ({ label, hint, type = 'text', options, format, unformat, big = false, ...props }) {
  const [field, { touched, error }, { setValue }] = useField(props.name)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const id = useId()
  const failed = touched && error
  const isPassword = type === 'password'
  const input = useRef(null)
  const wasSelected = useRef(false)

  // Al llegar con Tab el navegador selecciona todo; al cambiar a lo que se edita, esa selección se pierde.
  useLayoutEffect(() => {
    if (focused && wasSelected.current) input.current.select()
  }, [focused])

  const enter = ({ target }) => {
    wasSelected.current = Boolean(format) && target.value !== '' && target.selectionStart === 0 && target.selectionEnd === target.value.length
    setFocused(true)
  }
  const leave = (event) => {
    field.onBlur(event)
    setFocused(false)
    if (unformat) setValue(unformat(field.value))
  }
  const control = {
    ...props,
    ...field,
    value: format && !focused ? format(field.value) : field.value,
    onFocus: enter,
    onBlur: leave,
    id,
    'aria-invalid': failed ? true : undefined,
    'aria-describedby': failed ? `${id}-error` : hint ? `${id}-hint` : undefined,
    className: `${CONTROL} ${failed ? 'border-danger' : 'border-muted/75'} ${isPassword ? 'pr-12' : ''} ${big ? 'min-h-16 font-display text-3xl font-semibold tabular-nums' : 'text-base'}`
  }

  return (
    <div className='flex flex-col gap-1.5'>
      <label htmlFor={id} className='font-semibold'>{label}</label>
      <div className='relative'>
        {options
          ? <select {...control}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select>
          : <input ref={input} {...control} type={isPassword && visible ? 'text' : type} />}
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
