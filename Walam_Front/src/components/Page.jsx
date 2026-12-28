import { LuArrowLeft } from 'react-icons/lu'
import { Link } from 'react-router'

/** Pantalla con sesión: título de la pestaña, `h1` y, con `back`, el enlace para volver. */
export default function Page ({ title, back, wide = false, children }) {
  return (
    <div className={`mx-auto flex w-full flex-col gap-6 ${wide ? 'max-w-[1120px]' : 'max-w-xl'}`}>
      <title>{`${title} · EcoPay`}</title>
      <div className='flex items-center gap-2'>
        {back && (
          <Link to={back} aria-label='Volver' className='-ml-3 grid size-11 shrink-0 place-items-center rounded-control text-xl hover:bg-hoja-soft'>
            <LuArrowLeft aria-hidden='true' />
          </Link>
        )}
        <h1 className='min-w-0 text-3xl wrap-anywhere'>{title}</h1>
      </div>
      {children}
    </div>
  )
}
