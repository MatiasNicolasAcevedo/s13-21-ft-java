import { Link } from 'react-router'

const VARIANTS = {
  primary: 'bg-hoja text-white hover:bg-monte',
  secondary: 'bg-surface text-ink border border-line hover:border-hoja',
  quiet: 'text-hoja hover:bg-hoja-soft'
}

/** Botón o, con `to`, enlace con el mismo aspecto. Con `busy` ignora los clics y conserva el foco. */
export default function Button ({ variant = 'primary', to, busy = false, className = '', onClick, ...props }) {
  const look = `inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 py-2.5 text-center font-semibold transition-colors ${VARIANTS[variant]} ${className}`
  if (to) return <Link to={to} className={look} onClick={onClick} {...props} />
  return (
    <button
      type='button'
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      onClick={busy ? (event) => event.preventDefault() : onClick}
      className={`${look} aria-disabled:cursor-default aria-disabled:opacity-60`}
      {...props}
    />
  )
}
