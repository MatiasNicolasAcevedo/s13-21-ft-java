import { useState, useSyncExternalStore } from 'react'
import { LuArrowRightLeft, LuCreditCard, LuHistory, LuShieldCheck } from 'react-icons/lu'
import { Link, useNavigate } from 'react-router'
import collectScreen from '../../assets/app-cobrar.webp'
import homeScreen from '../../assets/app-inicio.webp'
import Button from '../../components/Button'
import Logo from '../../components/Logo'
import Notice from '../../components/Notice'
import Ridges from '../../components/Ridges'
import { getToken, subscribeToSession } from '../../services/session'
import { hasDemoAccount, useLogin } from '../../utils/useLogin'

const REPOSITORY = 'https://github.com/MatiasNicolasAcevedo/s13-21-ft-java'
const WIDTH = 'mx-auto w-full max-w-[1120px] px-5 lg:px-10'
const LINK = 'inline-flex min-h-11 items-center font-semibold underline underline-offset-4'

const FEATURES = [
  [LuArrowRightLeft, 'Transferir con confirmación', 'Por alias, CVU o número de cuenta. Antes de confirmar ves a quién le mandás.'],
  [LuHistory, 'Entender el mes', 'Cuánto entró, cuánto salió y en qué. Cada movimiento tiene su comprobante.'],
  [LuCreditCard, 'Pausar la tarjeta', 'Es virtual, se pide en el momento y se pausa o se reactiva con un toque.'],
  [LuShieldCheck, 'Reintentar sin miedo', 'Si se corta la conexión, repetir la operación no mueve el dinero dos veces.']
]

const Phone = ({ className = '', ...image }) => (
  <img width='600' height='1248' className={`h-auto rounded-[2rem] border-[6px] border-ink bg-canvas shadow-2xl ${className}`} {...image} />
)

/** Entrar, según haya sesión o cuenta de demo. */
function Start () {
  const signedIn = useSyncExternalStore(subscribeToSession, getToken)
  const { enter, busy, error } = useLogin()
  const navigate = useNavigate()
  const tryDemo = async () => await enter() && navigate('/inicio')
  if (signedIn) return <Button to='/inicio'>Ir a mi cuenta</Button>
  return (
    <>
      <div className='flex flex-wrap gap-3'>
        {hasDemoAccount() && <Button busy={busy} onClick={tryDemo}>Probar con la cuenta de demo</Button>}
        <Button to='/registro' variant={hasDemoAccount() ? 'secondary' : 'primary'}>Crear una cuenta</Button>
      </div>
      <Notice>{error}</Notice>
    </>
  )
}

function Hero () {
  return (
    <section className='relative overflow-hidden bg-[#e6f3da]'>
      <Ridges className='absolute inset-x-0 bottom-0 h-64 w-full sm:h-80 lg:h-72' />
      <div className={`${WIDTH} relative grid items-end gap-x-10 gap-y-12 pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:pt-16`}>
        <div className='flex flex-col items-start gap-6 lg:self-start lg:pt-10 lg:pb-80'>
          <h1 className='text-4xl leading-[1.05] sm:text-5xl lg:text-6xl'>Una billetera virtual para probar sin arriesgar un peso</h1>
          <p className='max-w-xl text-lg'>Transferí, cobrá con QR, pausá tu tarjeta y doná a proyectos ambientales. La app funciona de punta a punta; el dinero, los bancos y los proyectos son ficticios.</p>
          <Start />
        </div>
        <Phone src={homeScreen} alt='Inicio de EcoPay en un celular: saldo, accesos para transferir, cargar, cobrar y donar, y el resumen del mes.' fetchPriority='high' className='mx-auto -mb-40 w-64 sm:w-72 lg:-mb-32 lg:w-80' />
      </div>
    </section>
  )
}

function Collect () {
  return (
    <section className='overflow-hidden bg-monte text-white'>
      <div className={`${WIDTH} grid items-center gap-x-10 gap-y-10 py-16 lg:grid-cols-2 lg:py-24`}>
        <div className='flex flex-col gap-5 lg:order-2'>
          <h2 className='text-3xl sm:text-4xl'>Cobrá mostrando un QR</h2>
          <p className='text-lg'>Escribí el importe y mostrá el código o mandá el enlace. La otra persona lo abre con la cámara, ve a quién le paga y confirma.</p>
          <p className='text-lg'>Tu pantalla avisa sola cuando te pagaron. Cada código vence a los 30 minutos y se paga una sola vez.</p>
        </div>
        <Phone src={collectScreen} loading='lazy' alt='Pantalla de cobro de EcoPay con un código QR y el importe.' className='mx-auto w-56 sm:w-64 lg:order-1' />
      </div>
    </section>
  )
}

const LAYERS = 5

/** Lo mismo que pasa en la app: cada donación suma una sierra. */
function Impact () {
  const [donations, setDonations] = useState(3)
  const complete = donations === LAYERS
  return (
    <section className={`${WIDTH} py-16 lg:py-24`}>
      <div className='relative overflow-hidden rounded-card bg-[#e6f3da] px-6 pt-8 pb-60 sm:px-10 sm:pt-10'>
        <div className='flex max-w-xl flex-col items-start gap-5'>
          <h2 className='text-3xl sm:text-4xl'>Cada donación suma una sierra</h2>
          <p className='text-lg'>Doná a proyectos ambientales inventados y mirá crecer tu paisaje. Antes de confirmar, la app te dice a qué equivale: árboles, residuos retirados o energía solar.</p>
          <Button onClick={() => setDonations(complete ? 1 : donations + 1)}>{complete ? 'Empezar de nuevo' : 'Sumar una donación'}</Button>
          <p role='status'>{donations === 1 ? 'Una donación' : `${donations} donaciones`}{complete && ': paisaje completo'}</p>
        </div>
        <Ridges layers={donations} className='absolute inset-x-0 bottom-0 h-56 w-full' />
      </div>
    </section>
  )
}

function Features () {
  return (
    <section className={`${WIDTH} pb-16 lg:pb-24`}>
      <h2 className='pb-8 text-3xl sm:text-4xl'>También podés</h2>
      <ul className='grid gap-x-12 sm:grid-cols-2'>
        {FEATURES.map(([Icon, title, text]) => (
          <li key={title} className='flex gap-4 border-t border-line py-6'>
            <Icon aria-hidden='true' className='mt-1 shrink-0 text-2xl text-hoja' />
            <div>
              <h3 className='text-xl'>{title}</h3>
              <p className='text-muted'>{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function About () {
  return (
    <section className='border-t border-line bg-surface'>
      <div className={`${WIDTH} grid gap-x-10 gap-y-5 py-16 lg:grid-cols-2`}>
        <h2 className='text-3xl sm:text-4xl'>Un proyecto de portfolio, con el código a la vista</h2>
        <div className='flex flex-col items-start gap-4 text-lg'>
          <p>Nació en 2024 en un equipo de No Country y se retomó para terminarlo. La API usa Java 21, Spring Boot 4 y PostgreSQL; la web, React 19 y Tailwind 4.</p>
          <p>No hay bancos, tarjetas ni organizaciones reales detrás. No uses datos ni contraseñas verdaderas.</p>
          <a href={REPOSITORY} className={`${LINK} text-hoja`}>Ver el código en GitHub</a>
        </div>
      </div>
    </section>
  )
}

/** Portada pública: qué es EcoPay y cómo probarlo. */
export default function Landing () {
  return (
    <>
      <title>EcoPay · Billetera virtual de demostración</title>
      <header className='bg-[#e6f3da]'>
        <div className={`${WIDTH} flex flex-wrap items-center justify-between gap-4 pt-5`}>
          <span className='text-monte'><Logo /></span>
          <Link to='/ingresar' className={`${LINK} text-monte`}>Entrar</Link>
        </div>
      </header>
      <main>
        <Hero />
        <Collect />
        <Impact />
        <Features />
        <About />
      </main>
      <footer className='bg-monte text-white'>
        <div className={`${WIDTH} flex flex-wrap items-center justify-between gap-4 py-8`}>
          <Logo />
          <p>Dinero ficticio. Proyecto de portfolio.</p>
        </div>
      </footer>
    </>
  )
}
