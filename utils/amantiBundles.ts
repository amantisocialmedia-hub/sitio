import type { Product } from '~/composables/useProducts'
import type { CartItem } from '~/stores/cart'

const violet = { slug: 'whisper-micro-heated-purple-716770050205', label: 'Calor Violeta', art: 'violet' }
const sets = [
  {
    id: 'fresa', name: 'Mi primera tentación', copy: 'Un toque de calor y un beso de fresa.',
    parts: [violet, { slug: 'wet-flavored-lubricant-strawberry-3-1-oz-716222264044', label: 'Besos de Fresa', art: 'berry' }],
  },
  {
    id: 'sandia', name: 'Noche de antojos', copy: 'Empieza con un masaje. El resto, a tu gusto.',
    parts: [violet, { slug: '1-fl-oz-wet-juicy-watermelon-f-716222215084', label: 'Beso de Sandía', art: 'melon' },
      { slug: 'lociones-masaje-sunny', label: 'Loción para masaje Sunny', art: 'sunny' }],
  },
  {
    id: 'cereza', name: 'Sin prisa', copy: 'Tres velocidades y una nota de cereza.',
    parts: [{ slug: 'shane-s-world-sparkle-bllt-pink-716770088772', label: 'Chispa Rosa', art: 'pink' },
      { slug: 'feminine-arousal-gel-cereza', label: 'Despertar Cereza', art: 'cherry' }],
  },
]

export function availableBundles(find: (slug: string) => Product | undefined) {
  return sets.flatMap(set => {
    const pieces = set.parts.flatMap(part => {
      const p = find(part.slug)
      if (!p || p.agotado || !p.images?.[0] || !Number.isFinite(p.price) || p.price <= 0) return []
      const { slug, name, price, emoji, bg } = p
      return [{ ...part, photo: p.images[0], item: { slug, name, price, emoji, bg } }]
    })
    if (pieces.length !== set.parts.length) return []
    return [{ id: set.id, name: set.name, copy: set.copy, pieces }]
  })
}

type Bundle = ReturnType<typeof availableBundles>[number]
export function bundleOffer(bundle: Bundle, cart: Pick<CartItem, 'slug'>[]) {
  const missing = bundle.pieces.filter(p => !cart.some(i => i.slug === p.slug))
  const sum = (parts: Bundle['pieces']) => parts.reduce((cents,p) => cents + Math.round(p.item.price * 100), 0) / 100
  return { ...bundle, missing, price: sum(bundle.pieces), extra: sum(missing) }
}

