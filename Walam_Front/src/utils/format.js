const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' })
const dateTime = new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeStyle: 'short', hourCycle: 'h23' })

export const formatMoney = (amount) => money.format(amount)

export const formatDateTime = (date) => dateTime.format(new Date(date))
