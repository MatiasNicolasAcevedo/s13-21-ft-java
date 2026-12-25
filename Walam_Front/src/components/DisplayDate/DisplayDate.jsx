import { formatDateTime } from '../../utils/format'

const DisplayDate = ({ dateString }) => <p className='text-center'>Actualizado el {formatDateTime(dateString)}</p>

export default DisplayDate
