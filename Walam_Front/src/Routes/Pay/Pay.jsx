import { Form, Formik } from 'formik'
import { useNavigate } from 'react-router'
import * as Yup from 'yup'
import Button from '../../components/Button'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import TextField from '../../components/TextField'

/** El código solo o al final del enlace. */
const CODE = /(?:^|\/)([0-9a-z]{12})\/?$/i

const schema = Yup.object({
  code: Yup.string().trim().required('Pegá el enlace o el código.').matches(CODE, 'Revisalo: el código tiene 12 letras y números.')
})

/** Entrada a un cobro cuando no se abrió desde el QR. */
export default function Pay () {
  const navigate = useNavigate()
  return (
    <Page title='Pagar con QR'>
      <p>Escaneá el QR con la cámara de tu celular: abre el cobro directamente. O pegá acá el enlace o el código que te pasaron.</p>
      <Panel>
        <Formik initialValues={{ code: '' }} validationSchema={schema} onSubmit={({ code }) => navigate(`/pagar/${code.trim().match(CODE)[1].toUpperCase()}`)}>
          <Form noValidate className='flex flex-col gap-5'>
            <TextField name='code' label='Enlace o código' autoComplete='off' autoCapitalize='none' spellCheck='false' />
            <Button type='submit'>Continuar</Button>
          </Form>
        </Formik>
      </Panel>
    </Page>
  )
}
