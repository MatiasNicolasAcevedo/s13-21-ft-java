/** Capas de sierra, de la más lejana a la más cercana.
 */
const LAYERS = [
  ['#c3e4ab', 'M0 236C70 226 104 176 168 172S262 214 330 190 440 92 520 104s104 66 168 58S770 116 800 108V600H0Z'],
  ['#8fcf72', 'M0 318c60-6 92-52 150-46s74 48 138 34 92-86 160-84 88 62 150 60 118-62 202-74V600H0Z'],
  ['#4cb04a', 'M0 372c54 10 84 34 140 22s96-62 158-56 88 70 154 62 96-92 164-96 120 26 184 18V600H0Z'],
  ['#1b7f46', 'M0 470c70-8 108-60 176-52s92 62 160 54 104-66 172-62 82 44 142 34 104-40 150-44V600H0Z'],
  ['#0e4a34', 'M0 540c80 4 130-34 206-28s110 42 188 34 118-58 196-54 138 38 210 24V600H0Z']
]

/**
 * Dibujo decorativo de la marca. Se estira hasta ocupar todo su contenedor, sin recortar ninguna capa.
 * `layers`: cuántas mostrar, desde la más cercana.
 */
export default function Ridges ({ layers = LAYERS.length, className = '' }) {
  return (
    <svg viewBox='0 0 800 600' preserveAspectRatio='none' aria-hidden='true' className={className}>
      {LAYERS.slice(Math.max(LAYERS.length - layers, 0)).map(([color, path]) => <path key={color} fill={color} d={path} />)}
    </svg>
  )
}
