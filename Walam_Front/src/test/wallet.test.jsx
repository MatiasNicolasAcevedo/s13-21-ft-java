import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'
import { API, me, problem, server } from './server'

const fail = (path, detail = 'Algo salió mal.') =>
  server.use(http.post(`${API}/api/v1/${path}`, () => problem(500, detail)))

describe('depósitos, extracciones y donaciones', () => {
  it.each([
    ['/VirtualCashier?action=deposit', 'Depositar: Mercado Pago', 'Importe para Mercado Pago', 'Depósito realizado', '1.200,00'],
    ['/VirtualCashier?action=withdraw', 'Extraer: PayPal', 'Importe para PayPal', 'Extracción realizada', '800,00'],
    ['/Donate', 'Donar: WWF', 'Importe para WWF', 'Donación realizada', '800,00']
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
    ['/VirtualCashier?action=deposit', 'Depositar: Mercado Pago', 'Importe para Mercado Pago', 'deposit'],
    ['/VirtualCashier?action=withdraw', 'Extraer: Mercado Pago', 'Importe para Mercado Pago', 'withdraw'],
    ['/Donate', 'Donar: WWF', 'Importe para WWF', 'withdraw']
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
    await app.user.type(await screen.findByLabelText('Cuenta de destino'), account)
    await app.user.type(screen.getByLabelText('Importe'), amount)
    await app.user.click(screen.getByRole('button', { name: 'Transferir' }))
  }

  it('manda la cuenta y el importe con centavos, y confirma', async () => {
    let body
    server.use(http.post(`${API}/api/v1/transfer`, async ({ request }) => {
      body = await request.json()
      return HttpResponse.text('ok')
    }))
    await send(renderApp('/Transfer'), 'WL00000002', '100.5')

    expect(await screen.findByRole('dialog', { name: 'Transferencia realizada' })).toBeInTheDocument()
    expect(body).toEqual({ destinyAccount: 'WL00000002', amount: 100.5 })
  })

  it('si la cuenta no existe, lo dice y no confirma', async () => {
    server.use(http.post(`${API}/api/v1/transfer`, () => problem(404, 'No encontramos esa cuenta.')))
    await send(renderApp('/Transfer'), 'WL99999999', '10')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos esa cuenta.')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('marca en el campo lo que rechaza la API', async () => {
    server.use(http.post(`${API}/api/v1/transfer`, () =>
      problem(400, 'Revisá los datos marcados.', { destinyAccount: 'El número de cuenta empieza con WL.' })))
    await send(renderApp('/Transfer'), 'cualquiera', '10')

    expect(await screen.findByText('El número de cuenta empieza con WL.')).toBeInTheDocument()
  })
})

describe('movimientos', () => {
  it('se pueden buscar y abrir', async () => {
    const app = renderApp('/MovementsHistory')
    expect(await screen.findByText('Retiro o transferencia realizada')).toBeInTheDocument()

    await app.user.type(screen.getByLabelText('Buscar movimientos'), 'depósito')
    expect(screen.queryByText('Retiro o transferencia realizada')).not.toBeInTheDocument()

    await app.user.click(screen.getByText('Depósito realizado'))
    expect(await screen.findByText(/20 de diciembre de 2026/)).toBeInTheDocument()
    expect(screen.getByText(/1\.500,00/)).toBeInTheDocument()
  })

  it('un movimiento que no existe muestra el motivo', async () => {
    renderApp('/HistoryDetails/99')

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
    await app.user.click(await screen.findByRole('button', { name: 'Ver datos' }))
    expect(screen.getByText('4000 1111 2222 3333')).toBeInTheDocument()
  })

  it('si la API falla, no dice que está lista', async () => {
    fail('card/create')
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
