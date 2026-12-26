import { LuChevronRight, LuLogOut } from 'react-icons/lu'
import { Link } from 'react-router'
import Button from '../../components/Button'
import Page from '../../components/Page'
import { SECONDARY } from '../../Layouts/sections'
import { clearSession } from '../../services/session'

/** En el celular, lo que no entra en la barra inferior. */
export default function More () {
  return (
    <Page title='Más'>
      <ul className='divide-y divide-line rounded-surface border border-line bg-surface'>
        {SECONDARY.map(({ to, label, Icon }) => (
          <li key={to}>
            <Link to={to} className='flex min-h-14 items-center gap-4 rounded-surface px-4 font-semibold'>
              <Icon aria-hidden='true' className='text-2xl text-hoja' />
              <span className='grow'>{label}</span>
              <LuChevronRight aria-hidden='true' className='text-muted' />
            </Link>
          </li>
        ))}
      </ul>
      <Button variant='secondary' onClick={() => clearSession()}><LuLogOut aria-hidden='true' />Cerrar sesión</Button>
    </Page>
  )
}
