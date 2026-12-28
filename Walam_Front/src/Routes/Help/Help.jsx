import { LuChevronDown } from 'react-icons/lu'
import { Link } from 'react-router'
import Page from '../../components/Page'

const To = ({ to, children }) => <Link to={to} className='font-semibold text-hoja underline underline-offset-4'>{children}</Link>

const QUESTIONS = [
  ['¿Es dinero de verdad?', <>No. EcoPay es un proyecto de portfolio: el dinero, los bancos, la tarjeta y los proyectos ambientales son inventados. No uses datos reales.</>],
  ['¿Cómo consigo saldo para probar?', <>En <To to='/cargar'>Cargar dinero</To>, elegí una cuenta simulada y el importe. Se acredita en el momento.</>],
  ['¿Qué necesito para transferir?', <>El alias, el CVU o el número de cuenta de otra persona con cuenta en EcoPay. Antes de confirmar ves su nombre. Los tuyos están en <To to='/cuenta'>Alias y CVU</To>.</>],
  ['¿Cómo cobro con QR?', <>En <To to='/cobrar'>Cobrar con QR</To>, escribí el importe y mostrá el código o mandá el enlace. Vence a los 30 minutos y se paga una sola vez.</>],
  ['¿Cómo pago un QR?', <>Escaneá el código con la cámara del celular o abrí el enlace. También podés pegarlo en <To to='/pagar'>Pagar con QR</To>.</>],
  ['Se cortó la conexión mientras confirmaba. ¿Pagué dos veces?', <>No. Si repetís la misma operación, EcoPay la reconoce y no mueve el dinero otra vez. Podés comprobarlo en <To to='/actividad'>Actividad</To>.</>],
  ['¿Qué pasa si pauso la tarjeta?', <>Queda marcada como pausada hasta que la reactives. Conserva el número y el código.</>],
  ['¿Puedo recuperar mi contraseña?', <>No: la demo no manda correos. Si la olvidaste, creá otra cuenta.</>]
]

export default function Help () {
  return (
    <Page title='Ayuda'>
      <div className='divide-y divide-line rounded-surface border border-line bg-surface'>
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} className='group'>
            <summary className='flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-surface px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden'>
              {question}
              <LuChevronDown aria-hidden='true' className='shrink-0 text-xl text-muted transition-transform group-open:rotate-180' />
            </summary>
            <p className='px-4 pb-4'>{answer}</p>
          </details>
        ))}
      </div>
    </Page>
  )
}
