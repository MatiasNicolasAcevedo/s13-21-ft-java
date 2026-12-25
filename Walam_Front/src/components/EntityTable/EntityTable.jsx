import { useState } from 'react'
import { FaCheck } from 'react-icons/fa'
import { useNavigate } from 'react-router'
import { useUser } from '../../Context/useUser'
import FormError from '../FormError/FormError'
import Modal from '../Modal/Modal'
import MoneyInput from '../MoneyInput/MoneyInput'

const HEAD = ['Entidad', 'Monto', 'Estado', '']

/** Lista de entidades con importe y acción. Avisa el éxito solo cuando la API confirmó la operación. */
export default function EntityTable ({ entities, actionLabel, ActionIcon, successTitle, onSubmit }) {
  const [search, setSearch] = useState('')
  const [amounts, setAmounts] = useState({})
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const { refresh } = useUser()
  const navigate = useNavigate()

  const visible = entities.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()))

  const submit = async (name) => {
    const amount = Number(amounts[name])
    if (!amount) {
      setError('Ingresá un importe mayor que cero.')
      return
    }
    setError('')
    setSending(true)
    try {
      await onSubmit(amount, name)
      await refresh()
      setDone(true)
    } catch (failure) {
      setError(failure.fields?.amount ?? failure.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className='w-full h-4/5 flex flex-col p-2'>
      <input
        type='search'
        aria-label='Buscar entidad'
        placeholder='Buscar'
        className='bg-[#434740] border pl-2 p-1 my-3 w-full rounded-lg'
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {/* Fuera de la lista con scroll: se ve aunque se haya bajado hasta la última entidad. */}
      <FormError>{error}</FormError>
      <div role='region' aria-label='Entidades' tabIndex={0} className='min-h-0 overflow-y-auto'>
        <table className='w-full table-auto'>
          <thead>
            <tr>
              {HEAD.map((head) => <th key={head} className='bg-[#434740] px-2 py-2'>{head}</th>)}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ img, name }) => (
              <tr key={name} className='border-b last:border-b-0'>
                <td className='p-2'>
                  <div className='flex flex-col sm:flex-row items-center gap-3'>
                    <img src={img} alt='' className='border object-contain p-1 h-10 w-10' />
                    <p className='font-bold'>{name}</p>
                  </div>
                </td>
                <td className='p-2'>
                  <MoneyInput
                    label={`Importe para ${name}`}
                    value={amounts[name] ?? ''}
                    onChange={(value) => setAmounts({ ...amounts, [name]: value })}
                  />
                </td>
                <td className='p-2'>
                  <FaCheck title='Habilitado' className='p-2.5 bg-linear-to-b from-green-500 to-lime-400 rounded-sm text-white text-xs w-8 h-8' />
                </td>
                <td className='p-2'>
                  <button type='button' className='flex gap-2 w-[100px] disabled:opacity-50' disabled={sending} aria-label={`${actionLabel}: ${name}`} onClick={() => submit(name)}>
                    <ActionIcon className='rounded-full bg-black p-1 h-6 w-6 text-white text-center' /> {actionLabel}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal titulo={successTitle} texto='¡Operación exitosa!' isOpen={done} closeModal={() => navigate('/DashboardUser')} />
    </section>
  )
}
