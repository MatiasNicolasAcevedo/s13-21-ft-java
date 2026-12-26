/** Lo que se ve de otra persona: su nombre y su alias. Va dentro de una fila con `flex`. */
export default function Person ({ name, alias }) {
  return (
    <>
      <span aria-hidden='true' className='grid size-10 shrink-0 place-items-center rounded-full bg-hoja-soft font-semibold text-monte'>{name[0].toUpperCase()}</span>
      <span className='min-w-0 grow'>
        <span className='block font-semibold wrap-anywhere'>{name}</span>
        <span className='block text-sm text-muted wrap-anywhere'>{alias}</span>
      </span>
    </>
  )
}
