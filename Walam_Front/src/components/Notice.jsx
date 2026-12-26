import { LuCircleAlert, LuInfo } from 'react-icons/lu'

/** Al aparecer se trae a la vista: en pantallas bajas puede haber quedado arriba del scroll. */
const reveal = (element) => element?.scrollIntoView?.({ block: 'nearest' })

/** Aviso de error o, con `tone='info'`, informativo. Sin contenido no se dibuja. */
export default function Notice ({ tone = 'error', children }) {
  if (!children) return null
  const isError = tone === 'error'
  const Icon = isError ? LuCircleAlert : LuInfo
  return (
    <div
      ref={isError ? reveal : undefined}
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-control px-4 py-3 ${isError ? 'bg-danger-soft text-danger' : 'bg-hoja-soft text-monte'}`}
    >
      <Icon aria-hidden='true' className='mt-1 shrink-0' />
      <div className='min-w-0 wrap-anywhere'>{children}</div>
    </div>
  )
}
