import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDay, formatMonth, lastMonths, monthRange, toDay } from './format'

describe('fechas, con el día de Argentina', () => {
  // En UTC ya es enero; en Buenos Aires todavía es 31 de diciembre.
  beforeEach(() => vi.useFakeTimers({ now: new Date('2027-01-01T01:00:00Z') }))
  afterEach(() => vi.useRealTimers())

  it('el día cambia a la medianoche de Buenos Aires', () => {
    expect(toDay('2027-01-01T02:59:59Z')).toBe('2026-12-31')
    expect(toDay('2027-01-01T03:00:00Z')).toBe('2027-01-01')
  })

  it.each([
    ['2026-12-31T15:00:00Z', 'Hoy'],
    ['2026-12-31T02:00:00Z', 'Ayer'],
    ['2026-12-24T15:00:00Z', 'Jueves 24 de diciembre']
  ])('%s es «%s»', (date, text) => {
    expect(formatDay(date)).toBe(text)
  })

  it('los últimos meses cruzan el año y empiezan en el actual', () => {
    expect(lastMonths(3)).toEqual(['2026-12', '2026-11', '2026-10'])
  })

  it('un mes tiene nombre y límites', () => {
    expect(formatMonth('2026-12')).toBe('Diciembre de 2026')
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
  })
})
