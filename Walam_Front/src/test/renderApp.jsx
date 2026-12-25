import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { routes } from '../Router'
import { saveToken } from '../services/session'

/** Abre la app en `path`, con la sesión de Ana salvo que se pida lo contrario. */
export const renderApp = (path, { signedIn = true } = {}) => {
  if (signedIn) saveToken('token-de-ana')
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return { user: userEvent.setup(), router, path: () => router.state.location.pathname }
}
