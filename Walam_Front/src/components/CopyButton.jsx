import { useState } from 'react'
import { LuCheck, LuCopy } from 'react-icons/lu'
import Button from './Button'

/** Copia `text` y lo confirma. `label`: qué se copia, por ejemplo «Copiar alias». */
export default function CopyButton ({ text, label }) {
  const [result, setResult] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult('Copiado')
    } catch {
      // Sin permiso o sin HTTPS el navegador no deja.
      setResult('No se pudo copiar: seleccioná el texto.')
    }
  }

  const Icon = result === 'Copiado' ? LuCheck : LuCopy
  return (
    <div className='flex flex-wrap items-center gap-x-3'>
      <Button variant='secondary' onClick={copy}><Icon aria-hidden='true' />{label}</Button>
      <span role='status' className='text-sm text-muted'>{result}</span>
    </div>
  )
}
