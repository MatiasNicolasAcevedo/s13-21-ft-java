import Button from './Button'
import Notice from './Notice'

/** Todavía no llegaron los datos. */
export function Loading ({ label = 'Cargando…', rows = 3 }) {
  return (
    <div role='status' className='flex flex-col gap-3 py-2'>
      <span className='sr-only'>{label}</span>
      {Array.from({ length: rows }, (_, row) => <div key={row} className='h-12 animate-pulse rounded-control bg-line/70' />)}
    </div>
  )
}

/** No llegaron: dice por qué y deja reintentar. */
export function LoadError ({ children, onRetry }) {
  return (
    <div className='flex flex-col items-start gap-3'>
      <Notice>{children}</Notice>
      <Button variant='secondary' onClick={onRetry}>Reintentar</Button>
    </div>
  )
}

/** Llegaron y no hay nada. `children`: la acción para empezar. */
export function Empty ({ title, text, children }) {
  return (
    <div className='flex flex-col items-center gap-3 px-4 py-10 text-center'>
      <h2 className='text-xl'>{title}</h2>
      {text && <p className='max-w-sm text-muted'>{text}</p>}
      {children}
    </div>
  )
}
