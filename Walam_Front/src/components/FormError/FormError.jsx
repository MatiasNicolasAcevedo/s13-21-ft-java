export default function FormError ({ children }) {
  if (!children) return null
  return <p role='alert' className='text-red-400 text-sm text-center py-2'>{children}</p>
}
