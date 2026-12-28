import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderApp } from './renderApp'
import { API, cutFirstAnswer, impact, me, paymentRequest, problem, server } from './server'

const heading = (name) => screen.findByRole('heading', { level: 1, name })
const fail = (method, path, status = 500, detail = 'x') =>
  server.use(http[method](`${API}/api/v1/${path}`, () => problem(status, detail), { once: true }))
const FAILED = 'Algo falló de nuestro lado'
const card = () => ({ lastDigits: '3333', holder: 'Ana Paz', expiration: '2031-12', active: true })

describe('donaciones', () => {
  it('muestra lo donado y en qué se convirtió', async () => {
    Object.assign(impact, { total: 250, projects: [{ slug: 'monte-nativo', name: 'Raíces del Monte', total: 250, donations: 2, units: 2, unit: 'árboles nativos' }] })
    renderApp('/donar')

    const total = await screen.findByRole('region', { name: 'Tu impacto' })
    expect(total).toHaveTextContent('$ 250,00')
    expect(total).toHaveTextContent('2 donaciones a un proyecto.')
    expect(screen.getByText(/^Donaste/)).toHaveTextContent('Donaste $ 250,00: 2 árboles nativos.')
  })

  it('sin donaciones, invita a hacer la primera', async () => {
    renderApp('/donar')

    expect(await screen.findByText('Con tu primera donación aparece la primera sierra.')).toBeInTheDocument()
  })

  it('dice a qué equivale, termina en el comprobante y descuenta del saldo', async () => {
    const app = renderApp('/donar')
    await app.user.click(await screen.findByRole('link', { name: 'Donar a Raíces del Monte' }))

    expect(await heading('Donar a Raíces del Monte')).toBeInTheDocument()
    await app.user.type(await screen.findByLabelText('Importe'), '150')
    expect(screen.getByText('Equivale a 1 árbol nativo.')).toBeInTheDocument()
    await app.user.clear(screen.getByLabelText('Importe'))
    await app.user.type(screen.getByLabelText('Importe'), '200')
    expect(screen.getByText('Equivale a 2 árboles nativos.')).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Donar $\u00a0200,00' }))

    expect(await screen.findByText('Donaste')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver mi impacto' })).toHaveAttribute('href', '/donar')
    await app.user.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(await screen.findByText('$ 800,00')).toBeInTheDocument()
  })

  it('si la API falla, no dice que salió bien', async () => {
    fail('post', 'movements/donation')
    const app = renderApp('/donar/monte-nativo')

    await app.user.type(await screen.findByLabelText('Importe'), '200')
    await app.user.click(screen.getByRole('button', { name: /^Donar/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(FAILED)
    expect(app.path()).toBe('/donar/monte-nativo')
  })

  it('si se corta la respuesta y el saldo que queda no alcanza, igual se puede reintentar', async () => {
    const keys = cutFirstAnswer('movements/donation', 800)
    const app = renderApp('/donar/monte-nativo')

    await app.user.type(await screen.findByLabelText('Importe'), '800')
    await app.user.click(screen.getByRole('button', { name: /^Donar/ }))
    expect(await screen.findByText('Tenés $ 200,00 disponibles.')).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: /^Donar/ }))

    expect(await screen.findByText('Donaste')).toBeInTheDocument()
    expect(keys[1]).toBe(keys[0])
    expect(me.account.balance).toBe(200)
  })

  it('sin importe no llama a la API', async () => {
    const app = renderApp('/donar/monte-nativo')

    await app.user.click(await screen.findByRole('button', { name: 'Donar' }))

    expect(await screen.findByText('Ingresá un importe.')).toBeInTheDocument()
    expect(app.path()).toBe('/donar/monte-nativo')
  })

  it.each(['/donar', '/donar/monte-nativo'])('%s: si no llegan los proyectos, avisa y se puede reintentar', async (path) => {
    fail('get', 'projects')
    const app = renderApp(path)

    expect(await screen.findByRole('alert')).toHaveTextContent(FAILED)
    await app.user.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText(/Un vivero comunitario/)).toBeInTheDocument()
  })

  it('un proyecto que no existe lo dice', async () => {
    renderApp('/donar/nada')

    expect(await screen.findByText('No encontramos ese proyecto')).toBeInTheDocument()
  })
})

describe('tarjeta', () => {
  it('se pide una vez y después se puede ver', async () => {
    const app = renderApp('/tarjeta')

    await app.user.click(await screen.findByRole('button', { name: 'Pedir mi tarjeta' }))
    expect(await screen.findByText('•••• •••• •••• 3333')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveFocus()
    expect(screen.getByText('12/2031')).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Ver datos' }))
    expect(await screen.findByText('9990 1111 2222 3333')).toBeInTheDocument()
    expect(screen.getByText('012')).toBeInTheDocument()
    await app.user.click(await screen.findByRole('button', { name: 'Ocultar datos' }))
    expect(screen.queryByText('012')).not.toBeInTheDocument()
  })

  it('pausada, se ve pausada también en el inicio, y se puede reactivar', async () => {
    me.card = card()
    const app = renderApp('/tarjeta')

    await app.user.click(await screen.findByRole('button', { name: 'Pausar tarjeta' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Tu tarjeta está pausada')
    await app.user.click(screen.getAllByRole('link', { name: 'Inicio' })[0])
    expect(await screen.findByText('Pausada')).toBeInTheDocument()

    await app.user.click(screen.getByRole('link', { name: 'Ver tarjeta' }))
    await app.user.click(await screen.findByRole('button', { name: 'Reactivar tarjeta' }))
    expect(await screen.findByText('Activa')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('se ve pausada aunque después no lleguen los datos del usuario', async () => {
    me.card = card()
    const app = renderApp('/tarjeta')
    const pause = await screen.findByRole('button', { name: 'Pausar tarjeta' })
    server.use(http.get(`${API}/api/v1/me`, () => problem(500, 'x')))

    await app.user.click(pause)

    expect(await screen.findByText('Pausada')).toBeInTheDocument()
  })

  it('si no se pudo pausar, lo dice y sigue activa', async () => {
    me.card = card()
    fail('patch', 'card')
    const app = renderApp('/tarjeta')

    await app.user.click(await screen.findByRole('button', { name: 'Pausar tarjeta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(FAILED)
    expect(screen.getByText('Activa')).toBeInTheDocument()
  })

  it('si la API falla, no dice que está lista', async () => {
    fail('post', 'card')
    const app = renderApp('/tarjeta')

    await app.user.click(await screen.findByRole('button', { name: 'Pedir mi tarjeta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(FAILED)
    expect(screen.getByText('Todavía no tenés tarjeta')).toBeInTheDocument()
  })
})

describe('cobrar con QR', () => {
  it('genera el código y avisa solo cuando lo pagan', async () => {
    const app = renderApp('/cobrar')
    await app.user.type(await screen.findByLabelText('Importe'), '99,90')
    await app.user.type(screen.getByLabelText('Concepto (opcional)'), 'Pan')
    await app.user.click(screen.getByRole('button', { name: 'Generar QR' }))

    expect(await screen.findByRole('img', { name: /Código QR para pagar/ })).toBeInTheDocument()
    expect(paymentRequest).toMatchObject({ amount: 99.9, note: 'Pan' })
    await app.user.click(screen.getByRole('button', { name: 'Copiar enlace' }))
    expect(await screen.findByText('Copiado')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/pagar/ABCDEFGH1234`)

    paymentRequest.status = 'PAID'
    expect(await screen.findByText('Te pagaron', {}, { timeout: 5000 })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Código QR/ })).not.toBeInTheDocument()
  }, 10_000)

  it('si la API falla, no muestra un código', async () => {
    fail('post', 'payment-requests')
    const app = renderApp('/cobrar')

    await app.user.type(await screen.findByLabelText('Importe'), '10')
    await app.user.click(screen.getByRole('button', { name: 'Generar QR' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(FAILED)
    expect(app.path()).toBe('/cobrar')
  })

  it.each([
    [{ mine: true, status: 'EXPIRED' }, 'Este código venció'],
    [{ mine: false }, 'Este cobro es de otra persona']
  ])('%o: «%s», sin QR', async (changes, text) => {
    Object.assign(paymentRequest, changes)
    renderApp('/cobrar/ABCDEFGH1234')

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Código QR/ })).not.toBeInTheDocument()
  })
})

describe('pagar con QR', () => {
  it.each(['abcdefgh1234', 'https://ecopay.test/pagar/ABCDEFGH1234', ' https://ecopay.test/demo/pagar/ABCDEFGH1234/ '])('con «%s» muestra a quién y cuánto, y paga', async (typed) => {
    const app = renderApp('/pagar')
    await app.user.type(await screen.findByLabelText('Enlace o código'), typed)
    await app.user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(await screen.findByText('Beto Paz')).toBeInTheDocument()
    expect(screen.getByText('Verduras')).toBeInTheDocument()
    expect(me.account.balance).toBe(1000)
    await app.user.click(await screen.findByRole('button', { name: 'Pagar $\u00a0350,50' }))

    expect(await screen.findByText('Pagaste')).toBeInTheDocument()
    expect(app.path()).toBe('/actividad/EP0000000004')
    expect(me.account.balance).toBe(649.5)
  })

  it('un texto que no es un código se rechaza sin salir de la pantalla', async () => {
    const app = renderApp('/pagar')
    await app.user.type(await screen.findByLabelText('Enlace o código'), 'hola')
    await app.user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(await screen.findByText('Revisalo: el código tiene 12 letras y números.')).toBeInTheDocument()
    expect(app.path()).toBe('/pagar')
  })

  it.each([
    [{ status: 'PAID' }, 'Este cobro ya se pagó'],
    [{ status: 'EXPIRED' }, 'Este código venció'],
    [{ mine: true }, 'Este cobro es tuyo'],
    [{ amount: 1000.01 }, /Tu saldo no alcanza/],
    [{ code: 'OTRO' }, 'No encontramos ese cobro. Revisá el código.']
  ])('%o: «%s», sin botón para pagar', async (changes, text) => {
    Object.assign(paymentRequest, changes)
    renderApp('/pagar/ABCDEFGH1234')

    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Pagar/ })).not.toBeInTheDocument()
  })

  it('si se pagó mientras tanto, dice por qué y no muestra un comprobante', async () => {
    fail('post', 'payment-requests/:code/pay', 409, 'Este cobro ya se pagó.')
    const app = renderApp('/pagar/ABCDEFGH1234')

    await app.user.click(await screen.findByRole('button', { name: /^Pagar/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Este cobro ya se pagó.')
    expect(screen.queryByRole('button', { name: /^Pagar/ })).not.toBeInTheDocument()
    expect(app.path()).toBe('/pagar/ABCDEFGH1234')
  })

  it('si se corta la conexión, reintentar manda la misma clave', async () => {
    const keys = []
    server.use(http.post(`${API}/api/v1/payment-requests/:code/pay`, ({ request }) => {
      keys.push(request.headers.get('Idempotency-Key'))
      if (keys.length === 1) return HttpResponse.error()
    }))
    const app = renderApp('/pagar/ABCDEFGH1234')

    await app.user.click(await screen.findByRole('button', { name: /^Pagar/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectarnos')
    await app.user.click(screen.getByRole('button', { name: /^Pagar/ }))

    expect(await screen.findByText('Pagaste')).toBeInTheDocument()
    expect(keys[1]).toBe(keys[0])
  })

  it('si se corta la respuesta y el saldo que queda no alcanza, igual se puede reintentar', async () => {
    paymentRequest.amount = 600
    const keys = cutFirstAnswer('payment-requests/:code/pay', 600)
    const app = renderApp('/pagar/ABCDEFGH1234')

    await app.user.click(await screen.findByRole('button', { name: /^Pagar/ }))
    expect(await screen.findByText(/^Tenés \$ 400,00 disponibles/)).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos conectarnos')
    await app.user.click(screen.getByRole('button', { name: /^Pagar/ }))

    expect(await screen.findByText('Pagaste')).toBeInTheDocument()
    expect(keys[1]).toBe(keys[0])
    expect(me.account.balance).toBe(400)
  })

  it('acepta el código del enlace en minúsculas', async () => {
    renderApp('/pagar/abcdefgh1234')

    expect(await screen.findByText('Beto Paz')).toBeInTheDocument()
  })

  it('sin sesión, después de entrar vuelve al cobro', async () => {
    const app = renderApp('/pagar/ABCDEFGH1234', { signedIn: false })

    await app.user.type(await screen.findByLabelText('Usuario'), 'ana')
    await app.user.type(screen.getByLabelText('Contraseña'), 'Demo1234!')
    await app.user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('button', { name: /^Pagar/ })).toBeInTheDocument()
  })
})

describe('mis datos', () => {
  it('guarda los datos y lo confirma', async () => {
    const app = renderApp('/perfil')

    await app.user.type(await screen.findByLabelText('Nombre'), ' Ana ')
    await app.user.type(screen.getByLabelText('Apellido'), 'Paz')
    await app.user.type(screen.getByLabelText('Documento'), '30111222')
    await app.user.type(screen.getByLabelText('Teléfono'), '1122334455')
    await app.user.selectOptions(screen.getByLabelText('País'), 'Argentina')
    await app.user.click(screen.getByRole('button', { name: 'Guardar datos' }))

    expect(await screen.findByText('Guardamos tus datos.')).toBeInTheDocument()
    expect(me).toMatchObject({ firstName: 'Ana', phone: '1122334455', birthday: '1990-05-20', country: 'Argentina' })
  })

  it('marca lo que falta sin llamar a la API', async () => {
    const app = renderApp('/perfil')

    await app.user.click(await screen.findByRole('button', { name: 'Guardar datos' }))

    expect(await screen.findByText('Ingresá tu documento.')).toBeInTheDocument()
    expect(screen.getByLabelText('País')).toHaveAccessibleDescription('Elegí tu país.')
    expect(me.firstName).toBeUndefined()
  })

  it('si la API rechaza un dato, lo marca', async () => {
    Object.assign(me, { firstName: 'Ana', lastName: 'Paz', noIdentidad: '30111222', phone: '1122334455', country: 'Argentina' })
    server.use(http.put(`${API}/api/v1/me`, () => problem(400, 'Revisá los datos marcados.', { phone: 'Ese teléfono no sirve.' })))
    const app = renderApp('/perfil')

    await app.user.click(await screen.findByRole('button', { name: 'Guardar datos' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Revisá los datos marcados.')
    expect(screen.getByLabelText('Teléfono')).toHaveAccessibleDescription('Ese teléfono no sirve.')
    expect(screen.queryByText('Guardamos tus datos.')).not.toBeInTheDocument()
  })
})

describe('alias y CVU', () => {
  it('se pueden copiar', async () => {
    const app = renderApp('/cuenta')

    expect(await screen.findByText('0000003100012345678901')).toBeInTheDocument()
    await app.user.click(screen.getByRole('button', { name: 'Copiar alias' }))

    expect(await screen.findByText('Copiado')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe('sol.rio.eco')
  })

  it('si el navegador no deja copiar, lo dice', async () => {
    const app = renderApp('/cuenta')
    const button = await screen.findByRole('button', { name: 'Copiar CVU' })
    navigator.clipboard.writeText = () => Promise.reject(new Error('sin permiso'))

    await app.user.click(button)

    expect(await screen.findByText('No se pudo copiar: seleccioná el texto.')).toBeInTheDocument()
  })
})

describe('portada', () => {
  it('sin sesión lleva a crear una cuenta o entrar', async () => {
    renderApp('/', { signedIn: false })

    expect(await screen.findByRole('link', { name: 'Crear una cuenta' })).toHaveAttribute('href', '/registro')
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/ingresar')
    expect(screen.queryByRole('button', { name: 'Probar con la cuenta de demo' })).not.toBeInTheDocument()
    expect(document.title).toBe('EcoPay · Billetera virtual de demostración')
  })

  it('con sesión lleva a la cuenta', async () => {
    renderApp('/')

    expect(await screen.findByRole('link', { name: 'Ir a mi cuenta' })).toHaveAttribute('href', '/inicio')
  })

  it('cada donación suma una sierra, y al completar el paisaje empieza de nuevo', async () => {
    const app = renderApp('/', { signedIn: false })
    const more = await screen.findByRole('button', { name: 'Sumar una donación' })

    await app.user.click(more)
    expect(screen.getByRole('status')).toHaveTextContent('4 donaciones')
    await app.user.click(more)
    expect(screen.getByRole('status')).toHaveTextContent('5 donaciones: paisaje completo')
    await app.user.click(screen.getByRole('button', { name: 'Empezar de nuevo' }))
    expect(screen.getByRole('status')).toHaveTextContent('Una donación')
  })
})

describe('si no llegan los datos del usuario', () => {
  it.each(['/cuenta', '/perfil', '/tarjeta', '/donar/monte-nativo', '/pagar/ABCDEFGH1234'])('%s avisa y se puede reintentar', async (path) => {
    fail('get', 'me')
    const app = renderApp(path)

    expect(await screen.findByRole('alert')).toHaveTextContent(FAILED)
    await app.user.click(screen.getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})

describe('pantallas sin acciones', () => {
  it.each([
    ['/ayuda', '¿Es dinero de verdad?'],
    ['/no-existe', 'No encontramos esa página']
  ])('%s abre', async (path, text) => {
    renderApp(path)

    expect(await screen.findByText(text)).toBeInTheDocument()
  })

  it('el menú no tiene enlaces muertos', async () => {
    const app = renderApp('/mas')
    const links = within(await screen.findByRole('navigation', { name: 'Secciones' })).getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(links.length).toBeGreaterThan(10)

    for (const link of links) {
      await app.router.navigate(link)
      await screen.findByRole('heading', { level: 1 })
      expect(screen.queryByText('No encontramos esa página')).not.toBeInTheDocument()
    }
  })
})
