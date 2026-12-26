import { screen, waitFor } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'
import { API, me, problem, server } from './server'

const fail = (path, detail = 'Algo salió mal.') =>
  server.use(http.post(`${API}/api/v1/${path}`, () => problem(500, detail)))

describe('donaciones', () => {
  it('confirma y descuenta del saldo', async () => {
    const app = renderApp('/donar')

    await app.user.type(await screen.findByLabelText('Importe para Raíces del Monte'), '200')
    await app.user.click(screen.getByRole('button', { name: 'Donar: Raíces del Monte' }))

    expect(await screen.findByRole('dialog', { name: 'Donación realizada' })).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(app.path()).toBe('/inicio')
    expect(await screen.findByText('$ 800,00')).toBeInTheDocument()
  })

  it('si la API falla, no dice que salió bien', async () => {
    fail('movements/donation')
    const app = renderApp('/donar')

    await app.user.type(await screen.findByLabelText('Importe para Raíces del Monte'), '200')
    await app.user.click(screen.getByRole('button', { name: 'Donar: Raíces del Monte' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sin importe no llama a la API', async () => {
    const app = renderApp('/donar')

    await app.user.click(await screen.findByRole('button', { name: 'Donar: Raíces del Monte' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresá un importe mayor que cero.')
  })

  it('si no llegan los proyectos, avisa', async () => {
    server.use(http.get(`${API}/api/v1/projects`, () => problem(500, 'Algo salió mal.')))
    renderApp('/donar')

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
  })
})

describe('tarjeta', () => {
  it('se pide una vez y después se puede ver', async () => {
    const app = renderApp('/tarjeta')

    await app.user.click((await screen.findAllByRole('button', { name: 'Pedí tu tarjeta virtual EcoPay' }))[0])
    expect(await screen.findByText('**** **** **** 3333')).toBeInTheDocument()
    expect(screen.getByText('12/2031')).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Ver datos' }))
    expect(await screen.findByText('9990 1111 2222 3333')).toBeInTheDocument()
    expect(screen.getByText('012')).toBeInTheDocument()
    await app.user.click(await screen.findByRole('button', { name: 'Ocultar datos' }))
    expect(screen.queryByText('012')).not.toBeInTheDocument()
  })

  it('se puede pausar y reactivar', async () => {
    me.card = { lastDigits: '3333', holder: 'Ana Paz', expiration: '2031-12', active: true }
    const app = renderApp('/tarjeta')

    await app.user.click(await screen.findByRole('button', { name: 'Pausar tarjeta' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Tu tarjeta está pausada')
    await app.user.click(await screen.findByRole('button', { name: 'Reactivar tarjeta' }))
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('si no se pudo pausar, lo dice y sigue activa', async () => {
    me.card = { lastDigits: '3333', holder: 'Ana Paz', expiration: '2031-12', active: true }
    server.use(http.patch(`${API}/api/v1/card`, () => problem(500, 'Algo salió mal.')))
    const app = renderApp('/tarjeta')

    await app.user.click(await screen.findByRole('button', { name: 'Pausar tarjeta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('si la API falla, no dice que está lista', async () => {
    fail('card')
    const app = renderApp('/tarjeta')

    await app.user.click((await screen.findAllByRole('button', { name: 'Pedí tu tarjeta virtual EcoPay' }))[0])

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('perfil', () => {
  it('guarda los datos y vuelve al inicio', async () => {
    const app = renderApp('/perfil')

    await app.user.type(await screen.findByLabelText('Nombres'), 'Ana')
    await app.user.type(screen.getByLabelText('Apellidos'), 'Paz')
    await app.user.type(screen.getByLabelText('Número de Documento de Identidad'), '30111222')
    await app.user.type(screen.getByLabelText('Teléfono'), '1122334455')
    await app.user.selectOptions(screen.getByLabelText('Pais'), 'Argentina')
    await app.user.click(screen.getByRole('button', { name: 'Guardar datos' }))

    await waitFor(() => expect(app.path()).toBe('/inicio'))
    expect(me).toMatchObject({ firstName: 'Ana', phone: '1122334455', birthday: '1990-05-20', country: 'Argentina' })
  })
})

describe('pantallas sin acciones', () => {
  it.each([
    ['/', 'Green FinTech'],
    ['/cuenta', '0000003100012345678901'],
    ['/ayuda', 'Centro de Ayuda'],
    ['/no-existe', 'No encontramos esa página']
  ])('%s abre', async (path, text) => {
    renderApp(path)

    expect(await screen.findByText(text)).toBeInTheDocument()
  })
})
