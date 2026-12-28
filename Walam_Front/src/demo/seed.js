import MOVEMENTS from '../../../scripts/demo-movements.tsv?raw'

/** Los mismos de `Walam/src/main/resources/db/migration/V3__…sql`. */
export const PROJECTS = [
  {
    slug: 'monte-nativo',
    name: 'Raíces del Monte',
    place: 'Chaco',
    description: 'Un vivero comunitario cría algarrobos y quebrachos y los planta donde el monte se perdió.',
    unitCost: 1500,
    unitSingular: 'árbol nativo',
    unitPlural: 'árboles nativos'
  },
  {
    slug: 'costa-limpia',
    name: 'Marea Limpia',
    place: 'Costa atlántica',
    description: 'Vecinos y escuelas recorren la playa cada mes, juntan residuos y registran qué encuentran.',
    unitCost: 800,
    unitSingular: 'kilo de residuos retirado',
    unitPlural: 'kilos de residuos retirados'
  },
  {
    slug: 'humedal-vivo',
    name: 'Humedal Vivo',
    place: 'Delta del Paraná',
    description: 'Restaura juncales que filtran el agua, frenan las crecidas y dan refugio a las aves.',
    unitCost: 2500,
    unitSingular: 'metro cuadrado de humedal',
    unitPlural: 'metros cuadrados de humedal'
  },
  {
    slug: 'escuela-solar',
    name: 'Escuela Solar',
    place: 'Puna jujeña',
    description: 'Instala paneles en escuelas rurales que hoy dependen de un generador a gasoil.',
    unitCost: 1200,
    unitSingular: 'kilovatio hora de energía solar',
    unitPlural: 'kilovatios hora de energía solar'
  }
]

/** Las mismas personas que carga `scripts/seed-demo.sh`. */
export const PEOPLE = [
  {
    username: 'demo',
    email: 'demo@example.com',
    alias: 'sofia.ledesma.eco',
    profile: { firstName: 'Sofía', lastName: 'Ledesma', noIdentidad: '30111222', birthday: '1994-05-20', phone: '1155550100', country: 'Argentina' }
  },
  {
    username: 'demo2',
    email: 'demo2@example.com',
    alias: 'tomas.rivas.eco',
    profile: { firstName: 'Tomás', lastName: 'Rivas', noIdentidad: '31222333', birthday: '1992-09-03', phone: '1155550100', country: 'Argentina' }
  }
]

/** Operaciones de `scripts/demo-movements.tsv`: `{ days, time, user, operation, amount, who, note }`. */
export const OPERATIONS = MOVEMENTS.split('\n')
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const [days, time, user, operation, amount, who, note] = line.split('\t')
    return { days: Number(days), time, user, operation, amount: Number(amount), who, note: note?.trim() || null }
  })
