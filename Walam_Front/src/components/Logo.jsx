/** Isotipo y nombre. Toma el color del texto que lo rodea. */
export default function Logo ({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight ${className}`}>
      <svg viewBox='0 0 48 48' aria-hidden='true' className='size-9 fill-none stroke-current stroke-[3.6]' strokeLinecap='round' strokeLinejoin='round'>
        <path d='M4 15v-5a6 6 0 0 1 6-6h5M33 4h5a6 6 0 0 1 6 6v5M44 33v5a6 6 0 0 1-6 6h-5M15 44h-5a6 6 0 0 1-6-6v-5' />
        <path d='m24 11.5 11 6.25v12.5L24 36.5l-11-6.25v-12.5zM13 17.75 24 24l11-6.25M24 24v12.5' />
      </svg>
      EcoPay
    </span>
  )
}
