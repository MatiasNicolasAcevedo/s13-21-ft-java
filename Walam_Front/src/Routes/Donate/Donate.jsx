import { useLoad } from '../../utils/useLoad'
import Button from '../../components/Button'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import Ridges from '../../components/Ridges'
import { LoadError, Loading } from '../../components/States'
import { getImpact, getProjects } from '../../services/wallet'
import { formatMoney } from '../../utils/format'

const load = () => Promise.all([getProjects(), getImpact()]).then(([projects, impact]) => ({ projects, impact }))

/** El paisaje se completa con las donaciones: cada una suma una sierra. */
function Impact ({ total, projects }) {
  const donations = projects.reduce((sum, project) => sum + project.donations, 0)
  return (
    <section aria-label='Tu impacto' className='relative flex min-h-64 flex-col overflow-hidden rounded-card bg-[#e6f3da] p-6'>
      <h2 className='font-sans text-base font-normal'>Tu impacto</h2>
      <p className='font-display text-4xl font-semibold tabular-nums sm:text-5xl'>{formatMoney(total)}</p>
      <p className='pt-1'>
        {donations === 0
          ? 'Con tu primera donación aparece la primera sierra.'
          : `${donations === 1 ? 'Una donación' : `${donations} donaciones`} a ${projects.length === 1 ? 'un proyecto' : `${projects.length} proyectos`}.`}
      </p>
      <Ridges layers={donations} className='absolute inset-x-0 bottom-0 h-28 w-full' />
    </section>
  )
}

function Project ({ slug, name, place, description, unitCost, unitSingular, impact }) {
  return (
    <li className='flex'>
      <Panel className='flex w-full flex-col gap-3'>
        <div>
          <h3 className='text-xl'>{name}</h3>
          <p className='text-sm text-muted'>{place}</p>
        </div>
        <p>{description}</p>
        <p className='text-sm text-muted'>{formatMoney(unitCost)} equivalen a un {unitSingular}.</p>
        {impact && (
          <p className='rounded-control bg-sol/30 px-3 py-2'>
            Donaste <strong className='tabular-nums'>{formatMoney(impact.total)}</strong>{impact.units > 0 && `: ${impact.units} ${impact.unit}`}.
          </p>
        )}
        <Button to={`/donar/${slug}`} variant='secondary' className='mt-auto' aria-label={`Donar a ${name}`}>Donar</Button>
      </Panel>
    </li>
  )
}

/** Impacto acumulado y proyectos para donar. */
export default function Donate () {
  const { data, error, retry } = useLoad(load)
  return (
    <Page title='Donar' wide>
      {error && <LoadError onRetry={retry}>{error}</LoadError>}
      {!data && !error && <Loading label='Cargando proyectos…' rows={5} />}
      {data && (
        <>
          <Impact {...data.impact} />
          <section aria-labelledby='proyectos' className='flex flex-col gap-4'>
            <div>
              <h2 id='proyectos' className='text-2xl'>Proyectos</h2>
              <p className='text-muted'>Son inventados, y lo que rinde cada donación es una ilustración.</p>
            </div>
            <ul className='grid gap-4 sm:grid-cols-2'>
              {data.projects.map((project) => (
                <Project key={project.slug} {...project} impact={data.impact.projects.find(({ slug }) => slug === project.slug)} />
              ))}
            </ul>
          </section>
        </>
      )}
    </Page>
  )
}
