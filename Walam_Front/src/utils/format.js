/** Los días y los meses son los de Argentina, como en el back (`app.time-zone`). */
const timeZone = 'America/Argentina/Buenos_Aires'
const date = (options) => new Intl.DateTimeFormat('es-AR', { timeZone, ...options })

const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })
const dateTime = date({ dateStyle: 'long', timeStyle: 'short', hourCycle: 'h23' })
const time = date({ timeStyle: 'short', hourCycle: 'h23' })
const weekday = date({ weekday: 'long', day: 'numeric', month: 'long' })
const month = date({ month: 'long', year: 'numeric' })
const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone, dateStyle: 'short' })

const DAY = 24 * 60 * 60 * 1000

const capitalize = (text) => text[0].toUpperCase() + text.slice(1)

export const formatMoney = (amount) => money.format(amount)

export const formatDateTime = (value) => dateTime.format(new Date(value))

export const formatTime = (value) => time.format(new Date(value))

/** `2026-12-24` */
export const toDay = (value) => isoDay.format(new Date(value))

/** «Hoy», «Ayer» o «Jueves 24 de diciembre». */
export const formatDay = (value) => {
  const day = toDay(value)
  if (day === toDay(Date.now())) return 'Hoy'
  if (day === toDay(Date.now() - DAY)) return 'Ayer'
  return capitalize(weekday.format(new Date(value)).replace(',', ''))
}

/** `2026-12` → «Diciembre de 2026» */
export const formatMonth = (yearMonth) => capitalize(month.format(new Date(`${yearMonth}-15T12:00:00Z`)))

/** Los últimos `count` meses, del actual al más viejo: `['2026-12', '2026-11', …]`. */
export const lastMonths = (count) => {
  const [year, current] = toDay(Date.now()).split('-').map(Number)
  return Array.from({ length: count }, (_, back) => new Date(Date.UTC(year, current - 1 - back, 1)).toISOString().slice(0, 7))
}

/** Primer y último día de un mes: `{ from: '2026-12-01', to: '2026-12-31' }`. */
export const monthRange = (yearMonth) => {
  const [year, current] = yearMonth.split('-').map(Number)
  return { from: `${yearMonth}-01`, to: new Date(Date.UTC(year, current, 0)).toISOString().slice(0, 10) }
}
