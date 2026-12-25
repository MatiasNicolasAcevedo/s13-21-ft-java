const DESCRIPTIONS = {
  TOP_UP: 'Carga desde',
  WITHDRAWAL: 'Retiro a',
  TRANSFER_OUT: 'Transferencia a',
  TRANSFER_IN: 'Transferencia de',
  DONATION: 'Donación a',
  QR_PAYMENT: 'Pago con QR a',
  QR_COLLECTION: 'Cobro con QR de'
}

/** Qué fue y con quién, por ejemplo «Transferencia a Beto Paz». */
export const describeMovement = ({ type, counterparty }) => `${DESCRIPTIONS[type]} ${counterparty}`
