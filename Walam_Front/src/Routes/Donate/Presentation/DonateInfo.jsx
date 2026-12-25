import { useEffect, useState } from 'react'
import { FaArrowLeft } from 'react-icons/fa'
import { TiMinus } from 'react-icons/ti'
import { Link } from 'react-router'
import { EntityTable, FormError } from '../../../components'
import { donate, getProjects } from '../../../services/wallet'
import { formatMoney } from '../../../utils/format'

const DonateInfo = () => {
  const [projects, setProjects] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getProjects().then(setProjects, (failure) => setError(failure.message))
  }, [])

  return (
    <div className='w-full max-w-xl mt-4 flex flex-col justify-center items-center gap-3 pl-2'>
      <section className='flex items-center gap-3 self-start'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Donaciones</h1>
      </section>
      <p className='self-start'>Los proyectos son ficticios y su impacto es ilustrativo.</p>
      <FormError>{error}</FormError>
      {!projects && !error && <p className='text-xl'>Cargando proyectos...</p>}
      {projects && (
        <EntityTable
          entities={projects.map(({ slug, name, unitCost, unitSingular }) => ({
            id: slug,
            name,
            detail: `${formatMoney(unitCost)} equivalen a 1 ${unitSingular}`
          }))}
          actionLabel='Donar'
          ActionIcon={TiMinus}
          successTitle='Donación realizada'
          onSubmit={donate}
        />
      )}
    </div>
  )
}

export default DonateInfo
