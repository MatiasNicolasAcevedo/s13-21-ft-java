import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API, problem, server } from '../test/server'
import { topUp } from './wallet'

describe('clave de las operaciones', () => {
  /** Responde en orden y devuelve las claves recibidas. */
  const answer = (...responses) => {
    const keys = []
    server.use(http.post(`${API}/api/v1/movements/top-up`, ({ request }) => {
      keys.push(request.headers.get('Idempotency-Key'))
      return responses[keys.length - 1]()
    }))
    return keys
  }
  const ok = () => HttpResponse.json({ receipt: 'EP0000000001' }, { status: 201 })

  it.each([
    ['sin conexión', () => HttpResponse.error()],
    ['con una falla del servidor', () => problem(500, 'x')]
  ])('%s, reintentar lo mismo usa la misma clave', async (_, failure) => {
    const keys = answer(failure, ok, ok)

    await expect(topUp(10, 'Banco')).rejects.toThrow()
    await topUp(10, 'Banco')
    await topUp(10, 'Banco')

    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
    expect(keys[0]).toMatch(/^[0-9a-f]{32}$/)
  })

  it('con la sesión vencida, la clave se conserva para después de entrar', async () => {
    const keys = answer(() => HttpResponse.error(), () => problem(401, 'x'), ok)

    await expect(topUp(10, 'Banco')).rejects.toThrow()
    await expect(topUp(10, 'Banco')).rejects.toThrow()
    await topUp(10, 'Banco')

    expect(new Set(keys).size).toBe(1)
  })

  it('si la API la rechazó o cambian los datos, la clave es otra', async () => {
    const keys = answer(() => problem(422, 'x'), () => HttpResponse.error(), ok)

    await expect(topUp(10, 'Banco')).rejects.toThrow()
    await expect(topUp(10, 'Banco')).rejects.toThrow()
    await topUp(20, 'Banco')

    expect(new Set(keys).size).toBe(3)
  })
})
