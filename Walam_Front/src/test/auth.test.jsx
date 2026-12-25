import { screen, waitFor } from '@testing-library/react'
import { delay, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { getToken } from '../services/session'
import { renderApp } from './renderApp'
import { API, problem, server } from './server'

describe('sesión', () => {
  it('sin sesión, una pantalla privada lleva al login', async () => {
    const app = renderApp('/DashboardUser', { signedIn: false })

    expect(await screen.findByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(app.path()).toBe('/Login')
  })

  it('con los datos correctos entra al inicio', async () => {
    const app = renderApp('/Login', { signedIn: false })

    await app.user.type(await screen.findByLabelText('Nombre de usuario'), 'ana')
    await app.user.type(screen.getByLabelText('Contraseña'), 'Demo1234!')
    await app.user.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect((await screen.findAllByText(/1\.000,00/)).length).toBeGreaterThan(0)
    expect(app.path()).toBe('/DashboardUser')
  })

  it('con la clave equivocada dice por qué y no entra', async () => {
    const app = renderApp('/Login', { signedIn: false })

    await app.user.type(await screen.findByLabelText('Nombre de usuario'), 'ana')
    await app.user.type(screen.getByLabelText('Contraseña'), 'otra')
    await app.user.click(screen.getByRole('button', { name: 'Iniciar Sesión' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Usuario o contraseña incorrectos.')
    expect(getToken()).toBeNull()
  })

  it('cerrar sesión borra el token y vuelve al login', async () => {
    const app = renderApp('/DashboardUser')

    await app.user.click((await screen.findAllByRole('button', { name: 'Cerrar sesión' }))[0])

    await waitFor(() => expect(app.path()).toBe('/Login'))
    expect(getToken()).toBeNull()
  })

  it('si la sesión venció, lleva al login', async () => {
    server.use(http.get(`${API}/api/v1/users`, () => problem(401, 'Iniciá sesión para continuar.')))
    const app = renderApp('/DashboardUser')

    await waitFor(() => expect(app.path()).toBe('/Login'))
  })
})

describe('registro', () => {
  const fill = async (app, username) => {
    await app.user.type(await screen.findByLabelText('Nombre de usuario'), username)
    await app.user.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com')
    await app.user.type(screen.getByLabelText('Contraseña'), 'Demo1234!')
    await app.user.type(screen.getByLabelText('Repetir contraseña'), 'Demo1234!')
    await app.user.click(screen.getByRole('button', { name: 'Registrarse' }))
  }

  it('al terminar lleva al login', async () => {
    const app = renderApp('/Register', { signedIn: false })
    await fill(app, 'ana')

    await waitFor(() => expect(app.path()).toBe('/Login'))
  })

  it('mientras se envía no se puede volver a tocar el botón', async () => {
    server.use(http.post(`${API}/auth/register`, () => delay('infinite')))
    const app = renderApp('/Register', { signedIn: false })
    await fill(app, 'ana')

    await waitFor(() => expect(screen.getByRole('button', { name: 'Registrarse' })).toBeDisabled())
  })

  it('si el usuario existe, lo dice y se queda en el formulario', async () => {
    server.use(http.post(`${API}/auth/register`, () => problem(409, 'Ese nombre de usuario ya está en uso.')))
    const app = renderApp('/Register', { signedIn: false })
    await fill(app, 'ana')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese nombre de usuario ya está en uso.')
    expect(app.path()).toBe('/Register')
  })

  it('marca los datos inválidos sin llamar a la API', async () => {
    const app = renderApp('/Register', { signedIn: false })
    await fill(app, 'a b')

    expect(await screen.findByText(/Usá entre 3 y 20 letras/)).toBeInTheDocument()
    expect(app.path()).toBe('/Register')
  })
})
