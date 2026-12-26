import CopyButton from '../../components/CopyButton'
import Page from '../../components/Page'
import Panel from '../../components/Panel'
import UserGate from '../../components/UserGate'

/** Lo que hay que pasarle a otra persona para recibir una transferencia. */
export default function AccountData () {
  return (
    <Page title='Alias y CVU'>
      <p>Pasá cualquiera de estos datos para que te transfieran desde otra cuenta de EcoPay.</p>
      <UserGate>
        {({ alias, account }) => (
          <Panel>
            <dl className='divide-y divide-line'>
              {[['Alias', alias, 'Copiar alias'], ['CVU', account.cvu, 'Copiar CVU'], ['Número de cuenta', account.numberAccount, 'Copiar número']].map(([label, value, action]) => (
                <div key={label} className='flex flex-col gap-2 py-4 first:pt-0 last:pb-0'>
                  <dt className='text-sm text-muted'>{label}</dt>
                  <dd className='text-lg font-semibold tabular-nums wrap-anywhere'>{value}</dd>
                  <dd><CopyButton text={value} label={action} /></dd>
                </div>
              ))}
            </dl>
          </Panel>
        )}
      </UserGate>
    </Page>
  )
}
