import { useCallback } from 'react'
import { LuArrowRightLeft, LuLandmark, LuQrCode, LuScanLine, LuSprout, LuWallet } from 'react-icons/lu'
import { Link } from 'react-router'
import Button from '../../components/Button'
import MovementList from '../../components/MovementList'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import Ridges from '../../components/Ridges'
import { Empty, LoadError, Loading } from '../../components/States'
import { useUser } from '../../Context/useUser'
import { getMovements, getSummary } from '../../services/wallet'
import { formatMoney, formatMonth, lastMonths } from '../../utils/format'
import { useLoad } from '../../utils/useLoad'

const ACTIONS = [
  { to: '/transferir', label: 'Transferir', Icon: LuArrowRightLeft },
  { to: '/cargar', label: 'Cargar', Icon: LuWallet },
  { to: '/retirar', label: 'Retirar', Icon: LuLandmark },
  { to: '/cobrar', label: 'Cobrar', Icon: LuQrCode },
  { to: '/pagar', label: 'Pagar', Icon: LuScanLine },
  { to: '/donar', label: 'Donar', Icon: LuSprout }
]
const LINK = 'inline-flex min-h-11 items-center font-semibold text-hoja underline underline-offset-4'

const getLatest = () => getMovements({ size: 5 })

function Balance () {
  const { user, error, refresh } = useUser()
  if (error && !user) return <Panel title='Disponible'><LoadError onRetry={refresh}>{error}</LoadError></Panel>
  return (
    <section aria-label='Saldo' className='relative flex min-h-60 flex-col overflow-hidden rounded-card bg-[#e6f3da] p-6'>
      <p>Disponible</p>
      <p className='font-display text-4xl font-semibold tabular-nums sm:text-5xl'>{user ? formatMoney(user.account.balance) : <span className='text-2xl'>Cargando…</span>}</p>
      <Ridges className='absolute inset-x-0 bottom-0 h-28 w-full' />
    </section>
  )
}

function Latest () {
  const { data, error, retry } = useLoad(getLatest)
  return (
    <Panel title='Últimos movimientos' action={data?.items.length > 0 && <Link to='/actividad' className={LINK}>Ver toda la actividad</Link>}>
      {error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!data && !error && <Loading label='Cargando movimientos…' rows={5} />}
      {data?.items.length > 0 && <MovementList movements={data.items} level='h3' />}
      {data?.items.length === 0 && (
        <Empty title='Tu cuenta está lista' text='Cargá dinero ficticio y probá transferir, donar o pedir tu tarjeta.'>
          <Button to='/cargar'>Cargar dinero</Button>
        </Empty>
      )}
    </Panel>
  )
}

const Figure = ({ label, children, className = 'bg-hoja-soft' }) => (
  <div className={`rounded-control p-3 ${className}`}>
    <dt className='text-sm'>{label}</dt>
    <dd className='font-display text-xl font-semibold tabular-nums'>{children}</dd>
  </div>
)

function Month () {
  const [month] = lastMonths(1)
  const { data, error, retry } = useLoad(useCallback(() => getSummary(month), [month]))
  const donated = data?.byType.find(({ type }) => type === 'DONATION')?.total ?? 0
  return (
    <Panel title={formatMonth(month)} action={<Link to={`/actividad?mes=${month}`} className={LINK}>Ver en qué</Link>}>
      {error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!data && !error && <Loading label='Cargando el resumen…' rows={1} />}
      {data && (
        <dl className='grid gap-3 pt-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-2'>
          <Figure label='Entró'>{formatMoney(data.income)}</Figure>
          <Figure label='Salió'>{formatMoney(data.expense)}</Figure>
          <Figure label='Donaste a proyectos ambientales' className='bg-sol/30 xl:col-span-2'>{formatMoney(donated)}</Figure>
        </dl>
      )}
    </Panel>
  )
}

function CardStatus ({ card }) {
  return (
    <Panel title='Tarjeta' action={<Link to='/tarjeta' className={LINK}>{card ? 'Ver tarjeta' : 'Pedir tarjeta'}</Link>}>
      {card
        ? <p>Terminada en {card.lastDigits} · <strong>{card.active ? 'Activa' : 'Pausada'}</strong></p>
        : <p className='text-muted'>Es virtual y queda lista en el momento.</p>}
    </Panel>
  )
}

export default function Home () {
  const { user } = useUser()
  return (
    <Page title={user ? `Hola, ${user.firstName || user.username}` : 'Hola'} wide>
      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]'>
        <div className='flex flex-col gap-6'>
          <Balance />
          <nav aria-label='Operaciones'>
            <ul className='grid grid-cols-3 gap-2 sm:gap-3'>
              {ACTIONS.map(({ to, label, Icon }) => (
                <li key={to}>
                  <Link to={to} className='flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-surface border border-line bg-surface text-sm font-semibold hover:border-hoja sm:text-base'>
                    <Icon aria-hidden='true' className='text-2xl text-hoja' />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Month />
          {user && <CardStatus card={user.card} />}
        </div>
        <Latest />
      </div>
    </Page>
  )
}
