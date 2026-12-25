import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'
import { API, me, movements, problem, server } from './server'

const fail = (path, detail = 'Algo salió mal.') =>
  server.use(http.post(`${API}/api/v1/${path}`, () => problem(500, detail)))

describe('depósitos, extracciones y donaciones', () => {
  it.each([
    ['/VirtualCashier?action=deposit', 'Depositar: Mercado Pago', 'Importe para Mercado Pago', 'Depósito realizado', '1.200,00'],
    ['/VirtualCashier?action=withdraw', 'Extraer: PayPal', 'Importe para PayPal', 'Extracción realizada', '800,00'],
    ['/Donate', 'Donar: Raíces del Monte', 'Importe para Raíces del Monte', 'Donación realizada', '800,00']
  ])('%s: confirma y actualiza el saldo', async (path, button, input, title, balance) => {
    const app = renderApp(path)

    await app.user.type(await screen.findByLabelText(input), '200')
    await app.user.click(screen.getByRole('button', { name: button }))

    expect(await screen.findByRole('dialog', { name: title })).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(app.path()).toBe('/DashboardUser')
    expect((await screen.findAllByText((text) => text.includes(balance))).length).toBeGreaterThan(0)
  })

  it.each([
    ['/VirtualCashier?action=deposit', 'Depositar: Mercado Pago', 'Importe para Mercado Pago', 'movements/top-up'],
    ['/VirtualCashier?action=withdraw', 'Extraer: Mercado Pago', 'Importe para Mercado Pago', 'movements/withdrawal'],
    ['/Donate', 'Donar: Raíces del Monte', 'Importe para Raíces del Monte', 'movements/donation']
  ])('%s: si la API falla, no dice que salió bien', async (path, button, input, endpoint) => {
    fail(endpoint)
    const app = renderApp(path)

    await app.user.type(await screen.findByLabelText(input), '200')
    await app.user.click(screen.getByRole('button', { name: button }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    // En el celular la lista puede estar desplazada: el aviso no puede quedar adentro.
    expect(screen.getByRole('region', { name: 'Entidades' })).not.toContainElement(screen.getByRole('alert'))
  })

  it('si no llegan los proyectos, avisa', async () => {
    server.use(http.get(`${API}/api/v1/projects`, () => problem(500, 'Algo salió mal.')))
    renderApp('/Donate')

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
  })

  it('sin saldo suficiente muestra el motivo', async () => {
    const app = renderApp('/VirtualCashier?action=withdraw')

    await app.user.type(await screen.findByLabelText('Importe para Mercado Pago'), '1001')
    await app.user.click(screen.getByRole('button', { name: 'Extraer: Mercado Pago' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Tu saldo no alcanza')
  })

  it('sin importe no llama a la API', async () => {
    const app = renderApp('/VirtualCashier?action=deposit')

    await app.user.click(await screen.findByRole('button', { name: 'Depositar: Mercado Pago' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Ingresá un importe mayor que cero.')
  })

  it('cada entidad tiene su propio importe', async () => {
    const app = renderApp('/VirtualCashier?action=deposit')

    await app.user.type(await screen.findByLabelText('Importe para PayPal'), '50')

    expect(screen.getByLabelText('Importe para PayPal')).toHaveValue('$50')
    expect(screen.getByLabelText('Importe para Mercado Pago')).toHaveValue('')
  })
})

describe('transferencias', () => {
  const send = async (app, account, amount) => {
    await app.user.type(await screen.findByLabelText('Alias, CVU o número de cuenta'), account)
    await app.user.type(screen.getByLabelText('Importe'), amount)
    await app.user.click(screen.getByRole('button', { name: 'Transferir' }))
  }

  it('manda la cuenta y el importe con centavos, y confirma', async () => {
    let body
    server.use(http.post(`${API}/api/v1/movements/transfer`, async ({ request }) => {
      body = await request.json()
      return HttpResponse.json({ receipt: 'EP0000000003' }, { status: 201 })
    }))
    const app = renderApp('/Transfer')
    await app.user.type(await screen.findByLabelText('Concepto (opcional)'), 'Cena')
    await send(app, 'sol.rio.eco', '100.5')

    expect(await screen.findByRole('dialog', { name: 'Transferencia realizada' })).toBeInTheDocument()
    expect(body).toEqual({ to: 'sol.rio.eco', amount: 100.5, note: 'Cena' })
  })

  it('si la cuenta no existe, lo dice y no confirma', async () => {
    server.use(http.post(`${API}/api/v1/movements/transfer`, () => problem(404, 'No encontramos esa cuenta.')))
    await send(renderApp('/Transfer'), 'WL99999999', '10')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos esa cuenta.')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('marca en el campo lo que rechaza la API', async () => {
    server.use(http.post(`${API}/api/v1/movements/transfer`, () =>
      problem(400, 'Revisá los datos marcados.', { to: 'Revisá el alias, CVU o número de cuenta.' })))
    await send(renderApp('/Transfer'), 'cualquiera', '10')

    expect(await screen.findByText('Revisá el alias, CVU o número de cuenta.')).toBeInTheDocument()
  })
})

describe('movimientos', () => {
  it('se pueden buscar y abrir', async () => {
    const app = renderApp('/MovementsHistory')
    expect(await screen.findByText('Transferencia a Beto Paz')).toBeInTheDocument()

    await app.user.type(screen.getByLabelText('Buscar movimientos'), 'BANCO')
    const topUp = await screen.findByText('Carga desde Banco Demo')
    expect(screen.queryByText('Transferencia a Beto Paz')).not.toBeInTheDocument()

    await app.user.click(topUp)
    expect(await screen.findByText(/20 de diciembre de 2026/)).toBeInTheDocument()
    expect(screen.getByText(/1\.500,00/)).toBeInTheDocument()
    expect(screen.getByText('Comprobante EP0000000001')).toBeInTheDocument()
  })

  it('sin resultados lo dice', async () => {
    const app = renderApp('/MovementsHistory')

    await app.user.type(await screen.findByLabelText('Buscar movimientos'), 'nada')

    expect(await screen.findByText('No hay movimientos con esa búsqueda.')).toBeInTheDocument()
  })

  it('«Ver más» suma la página siguiente', async () => {
    movements.push({ receipt: 'EP0000000000', type: 'TRANSFER_IN', income: true, amount: 5, counterparty: 'Caro Díaz', createdAt: '2026-12-01T12:00:00Z' })
    const app = renderApp('/MovementsHistory')

    await app.user.click(await screen.findByRole('button', { name: 'Ver más' }))

    expect(await screen.findByText('Transferencia de Caro Díaz')).toBeInTheDocument()
    expect(screen.getByText('Transferencia a Beto Paz')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ver más' })).not.toBeInTheDocument()
  })

  it('si falla «Ver más», quedan los movimientos y se puede reintentar', async () => {
    movements.push({ receipt: 'EP0000000000', type: 'TRANSFER_IN', income: true, amount: 5, counterparty: 'Caro Díaz', createdAt: '2026-12-01T12:00:00Z' })
    const app = renderApp('/MovementsHistory')
    const more = await screen.findByRole('button', { name: 'Ver más' })
    server.use(http.get(`${API}/api/v1/movements`, () => problem(500, 'x'), { once: true }))

    await app.user.click(more)
    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.getByText('Transferencia a Beto Paz')).toBeInTheDocument()

    await app.user.click(screen.getByRole('button', { name: 'Ver más' }))
    expect(await screen.findByText('Transferencia de Caro Díaz')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('si no se puede cargar, muestra el motivo', async () => {
    server.use(http.get(`${API}/api/v1/movements`, () => problem(500, 'x')))
    renderApp('/MovementsHistory')

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
  })

  it('un movimiento que no existe muestra el motivo', async () => {
    renderApp('/HistoryDetails/EP9999999999')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos ese movimiento.')
  })
})

describe('tarjeta', () => {
  it('se pide una vez y después se puede ver', async () => {
    const app = renderApp('/DashboardUser')

    await app.user.click((await screen.findAllByRole('button', { name: 'Pedí tu tarjeta virtual EcoPay' }))[0])
    expect(await screen.findByRole('dialog', { name: '¡Tarjeta lista!' })).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Cerrar' }))

    await app.user.click(screen.getAllByRole('link', { name: 'Ver tu tarjeta virtual EcoPay' })[0])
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
    const app = renderApp('/VirtualCard')

    await app.user.click(await screen.findByRole('button', { name: 'Pausar tarjeta' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Tu tarjeta está pausada')
    await app.user.click(await screen.findByRole('button', { name: 'Reactivar tarjeta' }))
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('si no se pudo pausar, lo dice y sigue activa', async () => {
    me.card = { lastDigits: '3333', holder: 'Ana Paz', expiration: '2031-12', active: true }
    server.use(http.patch(`${API}/api/v1/card`, () => problem(500, 'Algo salió mal.')))
    const app = renderApp('/VirtualCard')

    await app.user.click(await screen.findByRole('button', { name: 'Pausar tarjeta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('si la API falla, no dice que está lista', async () => {
    fail('card')
    const app = renderApp('/DashboardUser')

    await app.user.click((await screen.findAllByRole('button', { name: 'Pedí tu tarjeta virtual EcoPay' }))[0])

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('perfil', () => {
  it('guarda los datos y vuelve al inicio', async () => {
    const app = renderApp('/UsersDataForm')

    await app.user.type(await screen.findByLabelText('Nombres'), 'Ana')
    await app.user.type(screen.getByLabelText('Apellidos'), 'Paz')
    await app.user.type(screen.getByLabelText('Número de Documento de Identidad'), '30111222')
    await app.user.type(screen.getByLabelText('Teléfono'), '1122334455')
    await app.user.selectOptions(screen.getByLabelText('Pais'), 'Argentina')
    await app.user.click(screen.getByRole('button', { name: 'Guardar datos' }))

    await waitFor(() => expect(app.path()).toBe('/DashboardUser'))
    expect(me).toMatchObject({ firstName: 'Ana', phone: '1122334455', birthday: '1990-05-20', country: 'Argentina' })
  })
})

describe('pantallas sin acciones', () => {
  it.each([
    ['/', 'Green FinTech'],
    ['/CVUUser', '0000003100012345678901'],
    ['/ForeignExchange', 'USD'],
    ['/Help', 'Centro de Ayuda'],
    ['/ForgotPassword', 'Recuperar Contraseña'],
    ['/no-existe', 'No encontramos esa página']
  ])('%s abre', async (path, text) => {
    renderApp(path)

    expect(await screen.findByText(text)).toBeInTheDocument()
  })
})
