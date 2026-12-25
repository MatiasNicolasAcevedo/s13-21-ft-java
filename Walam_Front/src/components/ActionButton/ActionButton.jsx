import { PiArrowSquareDown, PiArrowSquareRight, PiArrowSquareUp } from 'react-icons/pi'
import { Link } from 'react-router'

const ICONS = { option1: PiArrowSquareDown, option2: PiArrowSquareRight, option3: PiArrowSquareUp }

export default function ActionButton ({ info, option, link }) {
  const Icon = ICONS[option]

  return (
    <Link to={link} className='flex justify-between items-center border gap-2 rounded-xl overflow-hidden xl:border-black xl:bg-neutral-900'>
      <span className='pl-3'>{info}</span>
      <span className='p-3 xl:p-2 bg-linear-to-b from-green-500 to-lime-400 h-full'>
        <Icon className='text-[28px] text-white' />
      </span>
    </Link>
  )
}
