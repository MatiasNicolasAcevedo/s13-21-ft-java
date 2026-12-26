import {
  LuArrowDownLeft, LuArrowUpRight, LuLandmark, LuQrCode, LuSprout, LuWallet
} from 'react-icons/lu'

/** `label`: qué fue; `link`: cómo se une con la otra parte; `plural`: para sumar varios. */
export const TYPES = {
  TOP_UP: { label: 'Carga', link: 'desde', plural: 'Cargas', Icon: LuWallet },
  WITHDRAWAL: { label: 'Retiro', link: 'a', plural: 'Retiros', Icon: LuLandmark },
  TRANSFER_OUT: { label: 'Transferencia', link: 'a', plural: 'Transferencias enviadas', Icon: LuArrowUpRight },
  TRANSFER_IN: { label: 'Transferencia', link: 'de', plural: 'Transferencias recibidas', Icon: LuArrowDownLeft },
  DONATION: { label: 'Donación', link: 'a', plural: 'Donaciones', Icon: LuSprout },
  QR_PAYMENT: { label: 'Pago con QR', link: 'a', plural: 'Pagos con QR', Icon: LuQrCode },
  QR_COLLECTION: { label: 'Cobro con QR', link: 'de', plural: 'Cobros con QR', Icon: LuQrCode }
}

/** Qué fue y con quién, por ejemplo «Transferencia a Beto Paz». */
export const describeMovement = ({ type, counterparty }) => `${TYPES[type].label} ${TYPES[type].link} ${counterparty}`
