import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { API, problem, server } from '../test/server'
import { saveToken } from './session'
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

  /** Lo que queda después de recargar: el módulo arranca de cero y el almacenamiento sigue. */
  const reload = async () => {
    vi.resetModules()
    return import('./wallet')
  }
  /** Token con la forma de los del back. */
  const tokenOf = (username, issuedAt = 1) => `x.${btoa(JSON.stringify({ sub: username, iat: issuedAt }))}.x`
  afterEach(() => vi.useRealTimers())

  it('después de recargar, repetir la que quedó sin respuesta usa la misma clave', async () => {
    const keys = answer(() => HttpResponse.error(), ok, ok)
    await expect(topUp(10, 'Banco')).rejects.toThrow()

    const reloaded = await reload()
    await reloaded.topUp(10, 'Banco')
    await reloaded.topUp(10, 'Banco')

    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
  })

  it('la clave es de la persona: sigue si vuelve a entrar y otra no la usa', async () => {
    const keys = answer(() => HttpResponse.error(), ok, ok)
    saveToken(tokenOf('ana'))
    await expect(topUp(10, 'Banco')).rejects.toThrow()

    saveToken(tokenOf('beto'))
    await topUp(10, 'Banco')
    saveToken(tokenOf('ana', 2))
    await topUp(10, 'Banco')

    expect(keys[1]).not.toBe(keys[0])
    expect(keys[2]).toBe(keys[0])
  })

  it('pasada una hora, la misma operación es otra nueva', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const keys = answer(() => HttpResponse.error(), ok)
    await expect(topUp(10, 'Banco')).rejects.toThrow()

    vi.setSystemTime(Date.now() + 61 * 60 * 1000)
    await topUp(10, 'Banco')

    expect(keys[1]).not.toBe(keys[0])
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
