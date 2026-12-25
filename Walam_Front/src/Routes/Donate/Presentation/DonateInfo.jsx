import { FaArrowLeft } from 'react-icons/fa'
import { TiMinus } from 'react-icons/ti'
import { Link } from 'react-router'
import greenPeace from '../../../assets/greenpeace-600x599.png'
import ipen from '../../../assets/IPEN-logo.jpeg'
import ecologistas from '../../../assets/logo-vector-ecologistas-en-accion.jpg'
import wwf from '../../../assets/wwf-logo.png'
import { EntityTable } from '../../../components'
import { withdraw } from '../../../services/wallet'

const ENTITIES = [
  { img: wwf, name: 'WWF' },
  { img: ipen, name: 'IPEN' },
  { img: greenPeace, name: 'Greenpeace' },
  { img: ecologistas, name: 'Ecologistas en Acción' }
]

// La API todavía no tiene donaciones: el dinero sale como extracción (T-024).
const DonateInfo = () => {
  return (
    <div className='w-full max-w-xl mt-4 flex flex-col justify-center items-center gap-3 pl-2'>
      <section className='flex items-center gap-3 self-start'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Donaciones</h1>
      </section>
      <EntityTable entities={ENTITIES} actionLabel='Donar' ActionIcon={TiMinus} successTitle='Donación realizada' onSubmit={withdraw} />
    </div>
  )
}

export default DonateInfo
