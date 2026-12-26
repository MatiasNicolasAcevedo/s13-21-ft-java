/** Superficie blanca con título. `action`: enlace o control a la derecha del título. */
export default function Panel ({ title, action, className = '', children }) {
  return (
    <section className={`rounded-surface border border-line bg-surface p-4 sm:p-5 ${className}`}>
      {title && (
        <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
          <h2 className='text-xl'>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
