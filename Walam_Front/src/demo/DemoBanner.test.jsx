import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { expect, it, vi } from 'vitest'
import { login } from '../services/wallet'
import { getToken } from '../services/session'
import { createDemoApi } from './demoApi'
import DemoBanner from './DemoBanner'
import { fetchDemo } from './fetchDemo'

it('dice qué probar en cada pantalla, abre un cobro de ejemplo y permite empezar de nuevo', async () => {
  const router = createMemoryRouter([{ path: '*' }], { initialEntries: ['/demo/cobrar'], basename: '/demo' })
  const onReset = vi.fn()
  render(<DemoBanner router={router} onReset={onReset} />)

  expect(screen.getByRole('complementary', { name: 'Demo online' })).toHaveTextContent('todo es simulado')
  expect(screen.getByText(/alguien lo paga/)).toBeInTheDocument()
  await act(() => router.navigate('/pagar'))
  await userEvent.click(screen.getByRole('button', { name: 'Abrir un cobro de ejemplo' }))
  expect(router.state.location.pathname).toMatch(/^\/demo\/pagar\/[0-9A-Z]{12}$/)
  await userEvent.click(screen.getByRole('button', { name: 'Empezar de nuevo' }))
  expect(onReset).toHaveBeenCalledOnce()
})

it('la app usa la API simulada sin enterarse', async () => {
  vi.stubGlobal('fetch', fetchDemo(createDemoApi(window.localStorage), 0))

  await login({ username: 'demo', password: 'Demo1234!' })
  expect(getToken()).toMatch(/^demo\./)
  await expect(login({ username: 'demo', password: 'mala' })).rejects.toMatchObject({ status: 401, message: 'Usuario o contraseña incorrectos.' })
  vi.unstubAllGlobals()
})
