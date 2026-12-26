import { describe, expect, it } from 'vitest'
import { amountRule, formatAmount, parseAmount } from './amount'

describe('importes', () => {
  it.each([
    ['12500', 12500],
    ['12.500', 12500],
    ['1.250.000,75', 1250000.75],
    ['100.50', 100.5],
    ['100,5', 100.5],
    ['$ 1.500,00', 1500],
    ['0', 0]
  ])('%s se lee como %d', (text, amount) => {
    expect(parseAmount(text)).toBe(amount)
  })

  it.each(['', 'mil', '1,234', '1.23.456', '12,', '-5', '1e3', '10.5000', '0.500'])('«%s» no se entiende', (text) => {
    expect(parseAmount(text)).toBeNaN()
  })

  it.each([['12500.5', '12.500,50'], ['12500', '12.500'], ['mil', 'mil']])('%s se acomoda como %s', (text, shown) => {
    expect(formatAmount(text)).toBe(shown)
  })

  it.each([
    ['', 'Ingresá un importe.'],
    ['mil', /números y hasta dos decimales/],
    ['0', 'El importe tiene que ser mayor que cero.'],
    ['10.000.001', /El importe máximo/],
    ['1.000,01', /Tu saldo no alcanza: tenés \$\s1\.000,00/]
  ])('«%s» se rechaza con el motivo', async (text, message) => {
    await expect(amountRule(1000).validate(text)).rejects.toThrow(message)
  })

  it('con el saldo justo alcanza', async () => {
    await expect(amountRule(1000).validate('1.000')).resolves.toBe('1.000')
  })
})
