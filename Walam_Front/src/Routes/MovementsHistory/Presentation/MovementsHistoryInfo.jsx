import { Link } from 'react-router'
import { FaArrowLeft } from 'react-icons/fa'
import { HistoryItem } from '../../../components'
import { useState } from 'react'

const MovementsHistoryInfo = () => {
  const [searchTerm, setSearchTerm] = useState('')

  const handleSearch = (e) => {
    setSearchTerm(e.target.value)
  }
  return (
    <div className='w-full px-8 flex flex-col items-center'>
      <div className='flex items-center gap-3 self-start py-8 '>
        <Link to='/DashboardUser'> <FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>
          Historial de
          movimientos
        </h1>
      </div>
      <section className='flex flex-col w-full items-center justify-center'>
        <input
          type='search' aria-label='Buscar movimientos' placeholder='Buscar por nombre o concepto' maxLength={60} value={searchTerm}
          onChange={handleSearch} className='shadow-sm appearance-none border rounded-sm w-full  py-2 px-3 leading-tight text-[0.8rem] lg:text-[1rem] mb-6 xl:border xl:rounded-xl bg-[#434740] xl:shadow-md xl:border-neutral-700 text-white'
        />
        <div className='w-full'>
          {/* La clave vuelve a la primera página con cada búsqueda. */}
          <HistoryItem key={searchTerm} searchTerm={searchTerm} />
        </div>
      </section>
    </div>
  )
}

export default MovementsHistoryInfo
