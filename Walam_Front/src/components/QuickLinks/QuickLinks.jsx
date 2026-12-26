import { Link } from 'react-router'
import RoundButton from '../RoundButton/RoundButton'

export default function QuickLinks () {
  return (
    <nav aria-label='Accesos rápidos' className='flex justify-evenly'>
      <Link to='/donar'><RoundButton info='Donación' option='option1' /></Link>
      <Link to='/cuenta'><RoundButton info='CVU' option='option3' /></Link>
      <Link to='/divisas'><RoundButton info='Divisas' option='option4' /></Link>
    </nav>
  )
}
