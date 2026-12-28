import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import '../index.css'
import { router } from '../Router'
import { clearSession } from '../services/session'
import { createDemoApi } from './demoApi'
import DemoBanner from './DemoBanner'
import { fetchDemo } from './fetchDemo'

const api = createDemoApi(window.localStorage)
window.fetch = fetchDemo(api)

const reset = () => {
  api.reset()
  clearSession()
  window.location.assign(import.meta.env.BASE_URL)
}

createRoot(document.getElementById('root')).render(
  <>
    <DemoBanner router={router} onReset={reset} />
    <RouterProvider router={router} />
  </>
)
