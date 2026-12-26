import {
  LuArrowRightLeft, LuCircleHelp, LuCircleUser, LuCreditCard, LuHistory, LuHouse, LuIdCard, LuLandmark, LuQrCode, LuScanLine, LuSprout, LuWallet
} from 'react-icons/lu'

export const HOME = { to: '/inicio', label: 'Inicio', Icon: LuHouse }
export const ACTIVITY = { to: '/actividad', label: 'Actividad', Icon: LuHistory }
export const TRANSFER = { to: '/transferir', label: 'Transferir', Icon: LuArrowRightLeft }
export const CARD = { to: '/tarjeta', label: 'Tarjeta', Icon: LuCreditCard }

/** Lo que en el celular está en «Más» y en escritorio, debajo de las secciones principales. */
export const SECONDARY = [
  { to: '/cargar', label: 'Cargar dinero', Icon: LuWallet },
  { to: '/retirar', label: 'Retirar dinero', Icon: LuLandmark },
  { to: '/cobrar', label: 'Cobrar con QR', Icon: LuQrCode },
  { to: '/pagar', label: 'Pagar con QR', Icon: LuScanLine },
  { to: '/donar', label: 'Donar', Icon: LuSprout },
  { to: '/cuenta', label: 'Alias y CVU', Icon: LuIdCard },
  { to: '/perfil', label: 'Mis datos', Icon: LuCircleUser },
  { to: '/ayuda', label: 'Ayuda', Icon: LuCircleHelp }
]
