import Button from '../../components/Button'
import Ridges from '../../components/Ridges'

export default function NotFound () {
  return (
    <main className='relative flex min-h-dvh flex-col items-center gap-5 overflow-hidden bg-[#e6f3da] px-5 pt-[18vh] text-center'>
      <title>Página no encontrada · EcoPay</title>
      <h1 className='text-4xl'>No encontramos esa página</h1>
      <p>Puede que el enlace esté mal escrito o que ya no exista.</p>
      <Button to='/'>Ir al inicio</Button>
      <Ridges className='absolute inset-x-0 top-[45%] aspect-[4/3] min-h-full w-full' />
    </main>
  )
}
