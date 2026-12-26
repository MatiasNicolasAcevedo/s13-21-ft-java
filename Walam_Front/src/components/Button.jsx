import { Link } from 'react-router'

const VARIANTS = {
  primary: 'bg-hoja text-white hover:bg-monte',
  secondary: 'bg-surface text-ink border border-line hover:border-hoja',
  quiet: 'text-hoja hover:bg-hoja-soft'
}

/** Botón o, con `to`, enlace con el mismo aspecto. `busy` lo deshabilita mientras se envía. */
export default function Button ({ variant = 'primary', to, busy = false, className = '', ...props }) {
  const look = `inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 py-2.5 text-center font-semibold transition-colors ${VARIANTS[variant]} ${className}`
  if (to) return <Link to={to} className={look} {...props} />
  return <button type='button' disabled={busy} aria-busy={busy || undefined} className={`${look} disabled:cursor-default disabled:opacity-60`} {...props} />
}
