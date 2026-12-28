import { useState } from 'react'
import { Form, Formik } from 'formik'
import * as Yup from 'yup'
import Button from '../../components/Button'
import Notice from '../../components/Notice'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import TextField from '../../components/TextField'
import UserGate from '../../components/UserGate'
import { useUser } from '../../Context/useUser'
import { updateProfile } from '../../services/wallet'
import { toDay } from '../../utils/format'

/** Los valores son los de la API. */
const COUNTRIES = [
  ['', 'Elegí un país'],
  ['Argentina', 'Argentina'],
  ['Colombia', 'Colombia'],
  ['Costa_Rica', 'Costa Rica'],
  ['Mexico', 'México'],
  ['Panama', 'Panamá']
]

const text = (min, max, required) => Yup.string().trim().min(min, `Usá entre ${min} y ${max} caracteres.`).max(max, `Usá entre ${min} y ${max} caracteres.`).required(required)

const schema = Yup.object({
  firstName: text(2, 25, 'Ingresá tu nombre.'),
  lastName: text(2, 20, 'Ingresá tu apellido.'),
  noIdentidad: Yup.string().matches(/^\d{6,15}$/, 'Escribí el documento solo con números, entre 6 y 15.').required('Ingresá tu documento.'),
  phone: Yup.string().matches(/^\d{6,12}$/, 'Escribí el teléfono solo con números, entre 6 y 12.').required('Ingresá tu teléfono.'),
  birthday: Yup.string().required('Ingresá tu fecha de nacimiento.')
    .test('past', 'La fecha de nacimiento tiene que ser anterior a hoy.', (day) => !day || day < toDay(Date.now())),
  country: Yup.string().required('Elegí tu país.')
})

function ProfileForm ({ user }) {
  const { refresh } = useUser()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const initialValues = {
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    noIdentidad: user.noIdentidad ?? '',
    phone: user.phone ?? '',
    birthday: user.birthday ?? '',
    country: COUNTRIES.some(([value]) => value === user.country) ? user.country : ''
  }

  const submit = async (values, { setErrors }) => {
    setError('')
    setSaved(false)
    try {
      await updateProfile(schema.cast(values))
      await refresh()
      setSaved(true)
    } catch (failure) {
      setErrors(failure.fields)
      setError(failure.message)
    }
  }

  return (
    <Formik initialValues={initialValues} validationSchema={schema} onSubmit={submit}>
      {({ isSubmitting }) => (
        <Form noValidate className='flex flex-col gap-5'>
          <TextField name='firstName' label='Nombre' autoComplete='given-name' />
          <TextField name='lastName' label='Apellido' autoComplete='family-name' />
          <TextField name='noIdentidad' label='Documento' inputMode='numeric' hint='Solo números. Es una demo: podés inventarlo.' autoComplete='off' />
          <TextField name='phone' label='Teléfono' type='tel' hint='Solo números, con código de área.' autoComplete='tel-national' />
          <TextField name='birthday' label='Fecha de nacimiento' type='date' autoComplete='bday' />
          <TextField name='country' label='País' options={COUNTRIES} />
          <Notice>{error}</Notice>
          {saved && <Notice tone='info'>Guardamos tus datos.</Notice>}
          <Button type='submit' busy={isSubmitting}>Guardar datos</Button>
        </Form>
      )}
    </Formik>
  )
}

/** Datos personales. El nombre es el que ven los demás al transferir. */
export default function Profile () {
  return (
    <Page title='Mis datos'>
      <UserGate>
        {(user) => (
          <Panel>
            <p className='pb-5 text-muted wrap-anywhere'>Usuario <strong className='text-ink'>{user.username}</strong> · {user.email}</p>
            <ProfileForm user={user} />
          </Panel>
        )}
      </UserGate>
    </Page>
  )
}
