import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import Button from '../../components/Button'
import MovementList from '../../components/MovementList'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import { Empty, LoadError, Loading } from '../../components/States'
import { getMovements } from '../../services/wallet'
import { formatMonth, lastMonths, monthRange } from '../../utils/format'
import MonthSummary from './MonthSummary'

const TYPING_PAUSE = 300
const MONTHS_BACK = 12

const KINDS = {
  cargas: ['Cargas', 'TOP_UP'],
  retiros: ['Retiros', 'WITHDRAWAL'],
  transferencias: ['Transferencias', 'TRANSFER_OUT,TRANSFER_IN'],
  donaciones: ['Donaciones', 'DONATION'],
  qr: ['Pagos y cobros con QR', 'QR_PAYMENT,QR_COLLECTION']
}

const CONTROL = 'min-h-11 w-full rounded-control border border-muted/75 bg-surface px-3 text-base'

/** Páginas que se van sumando. Se monta de nuevo con cada filtro. */
function Results ({ filters, filtered, onClear }) {
  // Un objeto: pedir de nuevo la página que falló también cuenta como un cambio.
  const [wanted, setWanted] = useState({ page: 0 })
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const list = useRef(null)

  useEffect(() => {
    const { page } = wanted
    let current = true
    getMovements({ ...filters, page }).then(
      (next) => {
        if (!current) return
        setError('')
        setResult((previous) => page === 0 ? next : { ...next, items: [...previous.items, ...next.items], from: previous.items.length })
      },
      (failure) => current && setError(failure.message)
    )
    return () => { current = false }
  }, [filters, wanted])

  // Con la última página, «Ver más» desaparece: el foco sigue en el primer movimiento nuevo.
  useEffect(() => {
    if (result?.from && result.page + 1 >= result.totalPages) list.current.querySelectorAll('li a')[result.from]?.focus()
  }, [result])

  if (!result) {
    return error
      ? <LoadError onRetry={() => setWanted({ page: 0 })}>{error}</LoadError>
      : <Loading label='Cargando movimientos…' rows={6} />
  }
  if (result.items.length === 0) {
    return filtered
      ? <Empty title='No hay movimientos con esos filtros'><Button variant='secondary' onClick={onClear}>Quitar los filtros</Button></Empty>
      : <Empty title='Todavía no hay movimientos' text='Cargá dinero ficticio para empezar a usar la cuenta.'><Button to='/cargar'>Cargar dinero</Button></Empty>
  }
  return (
    <>
      <div ref={list}><MovementList movements={result.items} /></div>
      <div className='flex flex-col items-start gap-3 pt-3'>
        <Notice>{error}</Notice>
        {result.page + 1 < result.totalPages &&
          <Button variant='quiet' onClick={() => setWanted({ page: result.page + 1 })}>Ver más</Button>}
      </div>
    </>
  )
}

/** Historial con filtros, que quedan en la dirección, y resumen del mes. */
export default function Activity () {
  const [params, setParams] = useSearchParams()
  const months = lastMonths(MONTHS_BACK)
  const query = params.get('buscar') ?? ''
  const kind = params.get('tipo') ?? ''
  const month = months.includes(params.get('mes')) ? params.get('mes') : ''
  const [typed, setTyped] = useState(query)
  const [sent, setSent] = useState(query)
  const [seen, setSeen] = useState(query)

  // La búsqueda cambió desde afuera, por ejemplo con el menú: el campo la sigue.
  if (query !== seen) {
    setSeen(query)
    if (query !== sent) {
      setSent(query)
      setTyped(query)
    }
  }

  const change = (name, value) => setParams((previous) => {
    if (value) previous.set(name, value)
    else previous.delete(name)
    return previous
  }, { replace: true })

  useEffect(() => {
    if (typed.trim() === query) return
    const timer = setTimeout(() => {
      setSent(typed.trim())
      change('buscar', typed.trim())
    }, TYPING_PAUSE)
    return () => clearTimeout(timer)
  })

  const clear = () => {
    setTyped('')
    setParams({}, { replace: true })
  }

  const key = `${query}|${kind}|${month}`
  const shown = month || months[0]
  return (
    <Page title='Actividad' wide>
      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]'>
        <Panel className='order-2 lg:order-1'>
          <search className='grid gap-3 sm:grid-cols-2'>
            <label className='flex flex-col gap-1 text-sm font-semibold sm:col-span-2'>
              Buscar por nombre o concepto
              <input type='search' maxLength={60} value={typed} onChange={(event) => setTyped(event.target.value)} className={`${CONTROL} font-normal`} />
            </label>
            <label className='flex flex-col gap-1 text-sm font-semibold'>
              Tipo
              <select value={kind} onChange={(event) => change('tipo', event.target.value)} className={`${CONTROL} font-normal`}>
                <option value=''>Todos</option>
                {Object.entries(KINDS).map(([value, [text]]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </label>
            <label className='flex flex-col gap-1 text-sm font-semibold'>
              Mes
              <select value={month} onChange={(event) => change('mes', event.target.value)} className={`${CONTROL} font-normal`}>
                <option value=''>Todos</option>
                {months.map((value) => <option key={value} value={value}>{formatMonth(value)}</option>)}
              </select>
            </label>
          </search>
          <Filtered key={key} query={query} kind={kind} month={month} onClear={clear} />
        </Panel>
        <Panel title={formatMonth(shown)} className='order-1 lg:order-2'>
          <MonthSummary month={shown} />
        </Panel>
      </div>
    </Page>
  )
}

/** Fija los filtros mientras no cambien, para que `Results` no vuelva a pedir lo mismo. */
function Filtered ({ query, kind, month, onClear }) {
  const [filters] = useState(() => ({ q: query, type: KINDS[kind]?.[1], ...(month && monthRange(month)) }))
  return <Results filters={filters} filtered={Boolean(query || kind || month)} onClear={onClear} />
}
