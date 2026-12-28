import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'
import { API, cutFirstAnswer, me, movements, problem, server } from './server'

const heading = (name) => screen.findByRole('heading', { level: 1, name })
const older = { receipt: 'EP0000000000', type: 'TRANSFER_IN', income: true, amount: 5, counterparty: 'Caro Díaz', counterpartyAlias: 'rio.sol.eco', note: null, createdAt: '2026-12-01T12:00:00Z' }

describe('inicio', () => {
  it('muestra saldo, últimos movimientos y el mes', async () => {
    renderApp('/inicio')

    expect(await heading('Hola, ana')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Saldo' })).getByText('$ 1.000,00')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Transferencia a Beto Paz.*− \$\s500,00/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Carga desde Banco Demo.*\+ \$\s1\.500,00/ })).toBeInTheDocument()
    expect(await screen.findByText('$ 300,00')).toBeInTheDocument()
  })

  it('una cuenta nueva propone cargar dinero', async () => {
    movements.length = 0
    renderApp('/inicio')

    expect(await screen.findByRole('link', { name: 'Cargar dinero' })).toBeInTheDocument()
    expect(await screen.findByText('Tu cuenta está lista')).toBeInTheDocument()
  })

  it('si algo no carga, lo dice y se puede reintentar', async () => {
    server.use(http.get(`${API}/api/v1/me`, () => problem(500, 'x'), { once: true }))
    const app = renderApp('/inicio')

    await app.user.click(await screen.findByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('$ 1.000,00')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('cargar y retirar', () => {
  it.each([
    ['/cargar', 'Cargar $\u00a0250,50', 'Cargaste dinero', '$ 1.250,50'],
    ['/retirar', 'Retirar $\u00a0250,50', 'Retiraste dinero', '$ 749,50']
  ])('%s termina en el comprobante y actualiza el saldo', async (path, action, result, balance) => {
    const app = renderApp(path)

    await app.user.type(await screen.findByLabelText('Importe'), '250.50')
    await app.user.click(screen.getByRole('button', { name: action }))

    expect(await screen.findByText(result)).toBeInTheDocument()
    expect(screen.getByText('EP0000000003')).toBeInTheDocument()
    await app.user.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(await screen.findByText(balance)).toBeInTheDocument()
  })

  it('los importes rápidos completan el campo', async () => {
    const app = renderApp('/cargar')

    await app.user.click(await screen.findByRole('button', { name: '$ 50.000' }))

    expect(screen.getByLabelText('Importe')).toHaveValue('50.000')
    expect(screen.getByRole('button', { name: 'Cargar $\u00a050.000,00' })).toBeInTheDocument()
  })

  it('corregir un importe con separadores no lo cambia por mil', async () => {
    const app = renderApp('/cargar')
    const amount = await screen.findByLabelText('Importe')

    await app.user.click(screen.getByRole('button', { name: '$ 100.000' }))
    await app.user.click(amount)
    expect(amount).toHaveValue('100000')
    await app.user.keyboard('{Backspace}')
    expect(screen.getByRole('button', { name: 'Cargar $\u00a010.000,00' })).toBeInTheDocument()

    await app.user.tab()
    expect(amount).toHaveValue('10.000')
    await app.user.click(amount)
    await app.user.keyboard('0')
    expect(screen.getByRole('button', { name: 'Cargar $\u00a0100.000,00' })).toBeInTheDocument()
  })

  it('al volver con Tab queda todo seleccionado: lo que se escribe reemplaza al importe', async () => {
    const app = renderApp('/cargar')
    const amount = await screen.findByLabelText('Importe')

    await app.user.type(amount, '1000')
    await app.user.tab()
    await app.user.tab({ shift: true })
    expect(amount).toHaveFocus()
    await app.user.keyboard('500')

    expect(screen.getByRole('button', { name: 'Cargar $\u00a0500,00' })).toBeInTheDocument()
  })

  it('un importe escrito con punto de miles también se puede corregir', async () => {
    const app = renderApp('/retirar')
    const amount = await screen.findByLabelText('Importe')

    await app.user.type(amount, '5.000,50')
    await app.user.tab()
    expect(amount).toHaveValue('5.000,50')
    await app.user.click(amount)
    expect(amount).toHaveValue('5000,50')
  })

  it('usa el saldo de ahora, no el que había al abrir la app', async () => {
    const app = renderApp('/inicio')
    expect(await screen.findByText('$ 1.000,00')).toBeInTheDocument()
    me.account.balance = 3000

    await app.user.click(screen.getByRole('link', { name: 'Retirar' }))
    expect(await screen.findByText('Tenés $ 3.000,00 disponibles.')).toBeInTheDocument()
    me.account.balance = 4000
    await app.user.click(screen.getAllByRole('link', { name: 'Inicio' })[0])
    expect(await screen.findByText('$ 4.000,00')).toBeInTheDocument()
  })

  it('si se corta la respuesta, actualiza el saldo', async () => {
    server.use(http.post(`${API}/api/v1/movements/withdrawal`, () => {
      me.account.balance = 900
      return HttpResponse.error()
    }))
    const app = renderApp('/retirar')

    await app.user.type(await screen.findByLabelText('Importe'), '100')
    await app.user.click(screen.getByRole('button', { name: /Retirar/ }))

    expect(await screen.findByText('Tenés $ 900,00 disponibles.')).toBeInTheDocument()
  })

  it('si se corta la respuesta y el saldo que queda no alcanza, solo se puede reintentar el mismo importe', async () => {
    const keys = cutFirstAnswer('movements/withdrawal', 800)
    const app = renderApp('/retirar')
    const amount = await screen.findByLabelText('Importe')

    await app.user.type(amount, '800')
    await app.user.click(screen.getByRole('button', { name: /^Retirar/ }))
    expect(await screen.findByText('Tenés $ 200,00 disponibles.')).toBeInTheDocument()
    await app.user.clear(amount)
    await app.user.type(amount, '700')
    await app.user.click(screen.getByRole('button', { name: /^Retirar/ }))
    expect(await screen.findByText(/Tu saldo no alcanza/)).toBeInTheDocument()
    await app.user.clear(amount)
    await app.user.type(amount, '800')
    await app.user.click(screen.getByRole('button', { name: /^Retirar/ }))

    expect(await screen.findByText('Retiraste dinero')).toBeInTheDocument()
    expect(keys).toEqual([keys[0], keys[0]])
  })

  it('si no se pudo actualizar el saldo, lo avisa y se puede reintentar', async () => {
    const app = renderApp('/cargar')
    await app.user.type(await screen.findByLabelText('Importe'), '300')
    server.use(http.get(`${API}/api/v1/me`, () => problem(500, 'x')))
    await app.user.click(screen.getByRole('button', { name: /Cargar/ }))
    await app.user.click(await screen.findByRole('link', { name: 'Volver al inicio' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos actualizar tu saldo')
    server.resetHandlers()
    await app.user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('$ 1.300,00')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('no se puede retirar más que el saldo', async () => {
    const app = renderApp('/retirar')

    await app.user.type(await screen.findByLabelText('Importe'), '1000,01')
    await app.user.click(screen.getByRole('button', { name: /Retirar/ }))

    expect(await screen.findByText('Tu saldo no alcanza: tenés $ 1.000,00.')).toBeInTheDocument()
    expect(app.path()).toBe('/retirar')
  })

  it.each([
    ['falla el servidor', () => problem(500, 'x'), 'Algo falló de nuestro lado'],
    ['el saldo cambió en otro lado', () => problem(422, 'Tu saldo no alcanza para esta operación.'), 'Tu saldo no alcanza'],
    ['no hay conexión', () => HttpResponse.error(), 'No pudimos conectarnos']
  ])('si %s, dice por qué y no muestra un comprobante', async (_, answer, message) => {
    server.use(http.post(`${API}/api/v1/movements/withdrawal`, answer))
    const app = renderApp('/retirar')

    await app.user.type(await screen.findByLabelText('Importe'), '10')
    await app.user.click(screen.getByRole('button', { name: /Retirar/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(app.path()).toBe('/retirar')
  })
})

describe('transferir', () => {
  const choose = async (app, to = 'luna.mar.eco') => {
    await app.user.type(await screen.findByLabelText('Alias, CVU o número de cuenta'), to)
    await app.user.click(screen.getByRole('button', { name: 'Continuar' }))
  }
  const fillAmount = async (app, amount, note) => {
    await app.user.type(await screen.findByLabelText('Importe'), amount)
    if (note) await app.user.type(screen.getByLabelText('Concepto (opcional)'), note)
    await app.user.click(screen.getByRole('button', { name: 'Continuar' }))
  }

  it('muestra a quién y cuánto antes de confirmar, y termina en el comprobante', async () => {
    const app = renderApp('/transferir')
    await choose(app)
    // «Beto Paz» también está en Recientes: primero, el paso siguiente.
    await heading('¿Cuánto?')
    expect(screen.getByText('Beto Paz')).toBeInTheDocument()
    await fillAmount(app, '100,5', 'Cena')

    expect(await heading('Revisá y confirmá')).toBeInTheDocument()
    expect(screen.getByText('Beto Paz')).toBeInTheDocument()
    expect(me.account.balance).toBe(1000)
    await app.user.click(screen.getByRole('button', { name: 'Transferir $\u00a0100,50' }))

    expect(await screen.findByText('Transferiste')).toBeInTheDocument()
    expect(screen.getByText('Cena')).toBeInTheDocument()
    expect(movements[0]).toMatchObject({ amount: 100.5, counterpartyAlias: 'luna.mar.eco', note: 'Cena' })
  })

  it('«atrás» vuelve al paso anterior', async () => {
    const app = renderApp('/transferir')
    await choose(app)
    await fillAmount(app, '10')
    await heading('Revisá y confirmá')

    app.router.navigate(-1)
    expect(await heading('¿Cuánto?')).toBeInTheDocument()
    app.router.navigate(-1)
    expect(await heading('¿A quién le transferís?')).toBeInTheDocument()
  })

  it('se puede cambiar el importe sin escribir todo otra vez', async () => {
    const app = renderApp('/transferir')
    await choose(app)
    await fillAmount(app, '10', 'Cena')

    await app.user.click(await screen.findByRole('link', { name: 'Cambiar el importe' }))

    expect(await screen.findByLabelText('Importe')).toHaveValue('10')
    expect(screen.getByLabelText('Concepto (opcional)')).toHaveValue('Cena')
  })

  it('se puede elegir a alguien reciente', async () => {
    const app = renderApp('/transferir')

    await app.user.click(await screen.findByRole('button', { name: /Beto Paz/ }))

    expect(await heading('¿Cuánto?')).toBeInTheDocument()
  })

  it('si la cuenta no existe, lo dice y no avanza', async () => {
    const app = renderApp('/transferir')
    await choose(app, 'no.existe.eco')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos esa cuenta.')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('¿A quién le transferís?')
  })

  it('si la API la rechaza al confirmar, muestra el motivo y no un comprobante', async () => {
    server.use(http.post(`${API}/api/v1/movements/transfer`, () =>
      problem(400, 'Revisá los datos marcados.', { note: 'Usá solo letras, números y signos.' })))
    const app = renderApp('/transferir')
    await choose(app)
    await fillAmount(app, '10')

    await app.user.click(await screen.findByRole('button', { name: 'Transferir $\u00a010,00' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Usá solo letras, números y signos.')
    expect(app.path()).toBe('/transferir')
  })

  it('se puede repetir desde un comprobante', async () => {
    const app = renderApp('/actividad/EP0000000002')

    await app.user.click(await screen.findByRole('link', { name: 'Transferir de nuevo' }))

    expect(await heading('¿Cuánto?')).toBeInTheDocument()
    expect(screen.getByText('luna.mar.eco')).toBeInTheDocument()
  })
})

describe('actividad', () => {
  it('se puede buscar y abrir el comprobante', async () => {
    const app = renderApp('/actividad')
    expect(await screen.findByRole('link', { name: /Beto Paz/ })).toBeInTheDocument()

    await app.user.type(screen.getByLabelText('Buscar por nombre o concepto'), 'BANCO')
    await waitFor(() => expect(screen.queryByRole('link', { name: /Beto Paz/ })).not.toBeInTheDocument())
    await app.user.click(await screen.findByRole('link', { name: /Banco Demo/ }))

    expect(await heading('Comprobante')).toBeInTheDocument()
    expect(await screen.findByText(/20 de diciembre de 2026/)).toBeInTheDocument()
    expect(screen.getByText('EP0000000001')).toBeInTheDocument()
  })

  it('filtra por tipo y por mes, y los filtros quedan en la dirección', async () => {
    let query
    const app = renderApp('/actividad?mes=1999-01')
    await screen.findByRole('link', { name: /Beto Paz/ })
    server.events.on('request:start', ({ request }) => {
      const url = new URL(request.url)
      if (url.pathname === '/api/v1/movements') query = Object.fromEntries(url.searchParams)
    })

    await app.user.selectOptions(screen.getByLabelText('Tipo'), 'Cargas')
    await waitFor(() => expect(screen.queryByRole('link', { name: /Beto Paz/ })).not.toBeInTheDocument())
    const month = screen.getByLabelText('Mes').options[1]
    await app.user.selectOptions(screen.getByLabelText('Mes'), month)

    await waitFor(() => expect(query).toMatchObject({ type: 'TOP_UP', from: `${month.value}-01` }))
    expect(app.router.state.location.search).toBe(`?mes=${month.value}&tipo=cargas`)
    expect(await screen.findByRole('heading', { level: 2, name: month.text })).toBeInTheDocument()
    server.events.removeAllListeners()
  })

  it('volver a «Actividad» desde el menú también borra la búsqueda', async () => {
    const app = renderApp('/actividad')
    await app.user.type(await screen.findByLabelText('Buscar por nombre o concepto'), 'BANCO')
    await waitFor(() => expect(app.router.state.location.search).toBe('?buscar=BANCO'))

    await app.user.click(screen.getAllByRole('link', { name: 'Actividad' })[0])

    expect(await screen.findByRole('link', { name: /Beto Paz/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Buscar por nombre o concepto')).toHaveValue('')
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(app.router.state.location.search).toBe('')
  })

  it('sin resultados deja quitar los filtros', async () => {
    const app = renderApp('/actividad?buscar=nada')

    await app.user.click(await screen.findByRole('button', { name: 'Quitar los filtros' }))

    expect(await screen.findByRole('link', { name: /Beto Paz/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Buscar por nombre o concepto')).toHaveValue('')
  })

  it('el resumen dice cuánto entró, cuánto salió y en qué', async () => {
    renderApp('/actividad')

    expect(await screen.findByRole('heading', { level: 3, name: /Entró.*1\.500,00/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: /Salió.*800,00/ })).toBeInTheDocument()
    expect(screen.getByText('Transferencias enviadas')).toBeInTheDocument()
  })

  it('«Ver más» suma la página siguiente', async () => {
    movements.push(older)
    const app = renderApp('/actividad')

    await app.user.click(await screen.findByRole('button', { name: 'Ver más' }))

    expect(await screen.findByRole('link', { name: /Caro Díaz/ })).toHaveFocus()
    expect(screen.getByRole('link', { name: /Beto Paz/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ver más' })).not.toBeInTheDocument()
  })

  it('si falla «Ver más», quedan los movimientos y se puede reintentar', async () => {
    movements.push(older)
    const app = renderApp('/actividad')
    const more = await screen.findByRole('button', { name: 'Ver más' })
    server.use(http.get(`${API}/api/v1/movements`, () => problem(500, 'x'), { once: true }))

    await app.user.click(more)
    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    expect(screen.getByRole('link', { name: /Beto Paz/ })).toBeInTheDocument()

    await app.user.click(screen.getByRole('button', { name: 'Ver más' }))
    expect(await screen.findByRole('link', { name: /Caro Díaz/ })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    ['/actividad', 'movements'],
    ['/actividad', 'movements/summary'],
    ['/actividad/EP0000000001', 'movements/:receipt']
  ])('%s: si no carga %s, muestra el motivo y se puede reintentar', async (path, endpoint) => {
    server.use(http.get(`${API}/api/v1/${endpoint}`, () => problem(500, 'x'), { once: true }))
    const app = renderApp(path)

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo falló de nuestro lado')
    await app.user.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('un movimiento que no existe lo dice', async () => {
    renderApp('/actividad/EP9999999999')

    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos ese movimiento.')
  })
})
