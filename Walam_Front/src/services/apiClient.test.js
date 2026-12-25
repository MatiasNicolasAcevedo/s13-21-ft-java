import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API, problem, server } from '../test/server'
import { request } from './apiClient'
import { getToken, saveToken } from './session'

const answer = (resolver) => server.use(http.all(`${API}/prueba`, resolver))

describe('request', () => {
  it('manda el cuerpo como JSON y el token de la sesión', async () => {
    saveToken('abc')
    answer(async ({ request: sent }) => HttpResponse.json({
      auth: sent.headers.get('Authorization'), method: sent.method, body: await sent.json()
    }))

    await expect(request('/prueba', { method: 'POST', body: { amount: 5 } })).resolves.toEqual({
      auth: 'Bearer abc', method: 'POST', body: { amount: 5 }
    })
  })

  it('sin sesión no manda la cabecera de autorización', async () => {
    answer(({ request: sent }) => HttpResponse.json({ auth: sent.headers.get('Authorization') }))

    await expect(request('/prueba')).resolves.toEqual({ auth: null })
  })

  it('pasa el motivo y los campos que informa la API', async () => {
    answer(() => problem(400, 'Revisá los datos marcados.', { amount: 'Ingresá un importe.' }))

    await expect(request('/prueba')).rejects.toMatchObject({
      name: 'ApiError', status: 400, message: 'Revisá los datos marcados.', fields: { amount: 'Ingresá un importe.' }
    })
  })

  it.each([
    ['un 500 con detalle', () => problem(500, 'NullPointerException')],
    ['un error sin JSON', () => new HttpResponse('<html>Bad gateway</html>', { status: 502 })]
  ])('ante %s da un mensaje para el usuario', async (_, resolver) => {
    answer(resolver)

    await expect(request('/prueba')).rejects.toThrow('Algo falló de nuestro lado')
  })

  it('sin conexión lo dice', async () => {
    answer(() => HttpResponse.error())

    await expect(request('/prueba')).rejects.toThrow('No pudimos conectarnos')
  })

  it('un 401 con sesión la cierra; una falla del servidor, no', async () => {
    saveToken('vencido')
    answer(() => problem(500, 'x'))
    await expect(request('/prueba')).rejects.toThrow()
    expect(getToken()).toBe('vencido')

    answer(() => problem(401, 'Iniciá sesión para continuar.'))
    await expect(request('/prueba')).rejects.toThrow()
    expect(getToken()).toBeNull()
  })

  it('un 401 que llega tarde no cierra una sesión nueva', async () => {
    saveToken('viejo')
    answer(() => {
      saveToken('nuevo')
      return problem(401, 'Iniciá sesión para continuar.')
    })

    await expect(request('/prueba')).rejects.toThrow()
    expect(getToken()).toBe('nuevo')
  })
})
