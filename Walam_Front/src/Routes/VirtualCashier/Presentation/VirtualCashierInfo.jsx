import { FaArrowLeft } from 'react-icons/fa'
import { TiMinus, TiPlus } from 'react-icons/ti'
import { Link, useSearchParams } from 'react-router'
import applepay from '../../../assets/applepay.png'
import googlewallet from '../../../assets/googlewallet.png'
import mercadopago from '../../../assets/mercadopago.png'
import naranjax from '../../../assets/naranjax.png'
import paypal from '../../../assets/paypall.png'
import personalpay from '../../../assets/personalpay.png'
import { EntityTable } from '../../../components'
import { deposit, withdraw } from '../../../services/wallet'

const ENTITIES = [
  { img: mercadopago, name: 'Mercado Pago' },
  { img: personalpay, name: 'Personal Pay' },
  { img: applepay, name: 'Apple Pay' },
  { img: googlewallet, name: 'Google Wallet' },
  { img: naranjax, name: 'Naranja X' },
  { img: paypal, name: 'PayPal' }
]

const ACTIONS = {
  deposit: { actionLabel: 'Depositar', ActionIcon: TiPlus, successTitle: 'Depósito realizado', onSubmit: deposit },
  withdraw: { actionLabel: 'Extraer', ActionIcon: TiMinus, successTitle: 'Extracción realizada', onSubmit: withdraw }
}

const VirtualCashierInfo = () => {
  const [params] = useSearchParams()
  const action = params.get('action') === 'withdraw' ? 'withdraw' : 'deposit'

  return (
    <div className='w-full max-w-xl mt-4 flex flex-col justify-center items-center gap-3 pl-2'>
      <section className='flex items-center gap-3 self-start'>
        <Link to='/DashboardUser' aria-label='Volver'><FaArrowLeft /></Link>
        <h1 className='font-bold text-2xl'>Depósitos y extracciones</h1>
      </section>
      <EntityTable key={action} entities={ENTITIES} {...ACTIONS[action]} />
    </div>
  )
}

export default VirtualCashierInfo
