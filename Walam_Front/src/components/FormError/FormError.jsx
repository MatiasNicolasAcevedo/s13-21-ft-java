/** Aviso de error. Al aparecer se trae a la vista: en pantallas bajas puede haber quedado arriba del scroll. */
const reveal = (element) => element?.scrollIntoView?.({ block: 'nearest' })

export default function FormError ({ children }) {
  if (!children) return null
  return <p ref={reveal} role='alert' className='text-red-400 text-sm text-center py-2'>{children}</p>
}
