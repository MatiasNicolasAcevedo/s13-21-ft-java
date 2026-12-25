import { BiSolidDonateHeart } from 'react-icons/bi'
import { FaRegAddressCard } from 'react-icons/fa'
import { FaMoneyBillTrendUp } from 'react-icons/fa6'

const ICONS = { option1: BiSolidDonateHeart, option3: FaRegAddressCard, option4: FaMoneyBillTrendUp }

export default function RoundButton ({ info, option }) {
  const Icon = ICONS[option]

  return (
    <span className='flex flex-col items-center'>
      <span className='flex justify-center items-center border rounded-full p-3 bg-linear-to-b from-green-500 to-lime-400 h-16 w-16'>
        <Icon className='text-[32px] text-white' />
      </span>
      <span className='text-[0.8rem] font-medium mt-2'>{info}</span>
    </span>
  )
}
