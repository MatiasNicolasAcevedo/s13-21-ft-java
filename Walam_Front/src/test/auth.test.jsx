import { screen, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getToken } from '../services/session'
import { renderApp } from './renderApp'
import { API, movements, problem, server } from './server'

const enter = async (app, password = 'Demo1234!') => {
  await app.user.type(await screen.findByLabelText('Usuario'), 'ana')
  await app.user.type(screen.getByLabelText('Contraseña'), password)
  await app.user.click(screen.getByRole('button', { name: 'Entrar' }))
}
const expireSession = () =>
  server.use(http.get(`${API}/api/v1/me`, () => problem(401, 'Iniciá sesión para continuar.'), { once: true }))

describe('sesión', () => {
  it('con los datos correctos entra al inicio', async () => {
    const app = renderApp('/ingresar', { signedIn: false })

    await enter(app)

    expect(await screen.findByText(/1\.000,00/)).toBeInTheDocument()
    expect(app.path()).toBe('/inicio')
  })

  it('sin sesión, una pantalla privada pide entrar y después vuelve a ella', async () => {
    const app = renderApp(`/actividad/${movements[0].receipt}`, { signedIn: false })
    expect(await screen.findByRole('heading', { name: 'Entrá a tu cuenta' })).toBeInTheDocument()
    expect(app.path()).toBe('/ingresar')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    await enter(app)

    await waitFor(() => expect(app.path()).toBe(`/actividad/${movements[0].receipt}`))
  })

  it('si la sesión venció, lo avisa y al entrar vuelve a donde estaba', async () => {
    expireSession()
    const app = renderApp('/tarjeta')
    expect(await screen.findByText(/Tu sesión venció/)).toBeInTheDocument()

    await enter(app)

    await waitFor(() => expect(app.path()).toBe('/tarjeta'))
  })

  it('con la clave equivocada dice por qué y no entra', async () => {
    const app = renderApp('/ingresar', { signedIn: false })

    await enter(app, 'otra')

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos.')
    expect(getToken()).toBeNull()
  })

  it('sin completar los campos, dice qué falta', async () => {
    const app = renderApp('/ingresar', { signedIn: false })

    await app.user.click(await screen.findByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Ingresá tu usuario.')).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription('Ingresá tu contraseña.')
  })

  it.each([['/inicio'], ['/mas']])('cerrar sesión en %s borra el token y no guarda la pantalla', async (path) => {
    const app = renderApp(path)

    const buttons = await screen.findAllByRole('button', { name: 'Cerrar sesión' })
    await app.user.click(buttons.at(-1))

    await waitFor(() => expect(app.path()).toBe('/ingresar'))
    expect(getToken()).toBeNull()
    expect(app.router.state.location.state).toBeNull()
  })

  it('con sesión, la pantalla de entrar lleva al inicio', async () => {
    const app = renderApp('/ingresar')

    await waitFor(() => expect(app.path()).toBe('/inicio'))
  })

  it('al cambiar de pantalla, el foco pasa al contenido', async () => {
    const app = renderApp('/mas')

    await app.user.click((await screen.findAllByRole('link', { name: 'Ayuda' }))[0])

    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())
  })
})

describe('cuenta de demo', () => {
  afterEach(() => vi.unstubAllEnvs())

  it.each(['/ingresar', '/'])('en %s, entra con un toque si está habilitada', async (path) => {
    vi.stubEnv('VITE_DEMO_LOGIN', 'true')
    let body
    server.use(http.post(`${API}/auth/login`, async ({ request }) => {
      body = await request.json()
      return HttpResponse.json({ token: 'token-de-demo' })
    }))
    const app = renderApp(path, { signedIn: false })

    await app.user.click(await screen.findByRole('button', { name: 'Probar con la cuenta de demo' }))

    await waitFor(() => expect(app.path()).toBe('/inicio'))
    expect(body.username).toBe('demo')
  })

  it('si no, no se ofrece', async () => {
    vi.stubEnv('VITE_DEMO_LOGIN', '')
    renderApp('/ingresar', { signedIn: false })

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /demo/ })).not.toBeInTheDocument()
  })
})

describe('registro', () => {
  const fill = async (app, username) => {
    await app.user.type(await screen.findByLabelText('Usuario'), username)
    await app.user.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com')
    await app.user.type(screen.getByLabelText('Contraseña'), 'Demo1234!')
    await app.user.click(screen.getByRole('button', { name: 'Crear cuenta' }))
  }

  it('al terminar entra al inicio', async () => {
    const app = renderApp('/registro', { signedIn: false })
    await fill(app, 'ana')

    await waitFor(() => expect(app.path()).toBe('/inicio'))
    expect(getToken()).toBe('token-nuevo')
  })

  it('mientras se envía, volver a tocar el botón no lo manda otra vez y el foco sigue ahí', async () => {
    let sent = 0
    server.use(http.post(`${API}/auth/register`, () => {
      sent++
      return delay('infinite')
    }))
    const app = renderApp('/registro', { signedIn: false })
    await fill(app, 'ana')
    const button = screen.getByRole('button', { name: 'Crear cuenta' })

    await waitFor(() => expect(button).toHaveAttribute('aria-disabled', 'true'))
    await app.user.click(button)
    await app.user.type(screen.getByLabelText('Usuario'), '{Enter}')
    await waitFor(() => expect(sent).toBe(1))
    await app.user.click(button)

    expect(sent).toBe(1)
    expect(button).toHaveFocus()
  })

  it('al pasar entre ingreso y registro, el foco va al contenido nuevo', async () => {
    const app = renderApp('/ingresar', { signedIn: false })
    await app.user.click(await screen.findByRole('link', { name: 'Creá una' }))

    expect(await screen.findByRole('heading', { name: 'Creá tu cuenta' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('si el usuario existe, lo dice y se queda en el formulario', async () => {
    server.use(http.post(`${API}/auth/register`, () => problem(409, 'Ese nombre de usuario ya está en uso.')))
    const app = renderApp('/registro', { signedIn: false })
    await fill(app, 'ana')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese nombre de usuario ya está en uso.')
    expect(app.path()).toBe('/registro')
  })

  it('marca los datos inválidos sin llamar a la API', async () => {
    const app = renderApp('/registro', { signedIn: false })
    await fill(app, 'a b')

    expect(await screen.findByLabelText('Usuario')).toBeInvalid()
    expect(screen.getByLabelText('Usuario')).toHaveAccessibleDescription(/Usá entre 3 y 20 letras/)
    expect(app.path()).toBe('/registro')
  })

  it('la contraseña se puede mostrar', async () => {
    const app = renderApp('/registro', { signedIn: false })
    await app.user.click(await screen.findByRole('button', { name: 'Mostrar contraseña' }))

    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')
  })
})
