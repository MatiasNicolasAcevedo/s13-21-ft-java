import { IoIosCloseCircle } from 'react-icons/io'
import modal from '../../assets/Modal.png'

const Modal = ({ isOpen, closeModal, titulo, texto }) => {
  if (!isOpen) return null

  return (
    <div role='dialog' aria-modal='true' aria-labelledby='modal-title' className='absolute inset-0 z-10 backdrop-blur-sm bg-[#1E1E1E99] w-full h-full flex flex-col justify-center items-center'>
      <div className='relative w-[300px] bg-[#3E3E3E] p-8 rounded-3xl border border-[#249C3B] text-center'>
        <button type='button' autoFocus aria-label='Cerrar' onClick={closeModal} className='absolute text-[#249C3B] top-[-20px] right-[-20px]'>
          <IoIosCloseCircle className='size-[40px]' />
        </button>
        <p id='modal-title' className='text-[#249C3B] font-bold text-xl mb-2'>{titulo}</p>
        <p>{texto}</p>
      </div>
      <img src={modal} alt='' className='absolute bottom-[40px] right-[40px] w-[200px]' />
    </div>
  )
}

export default Modal
