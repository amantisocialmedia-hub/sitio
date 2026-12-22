import type { Product } from '~/composables/useProducts'

const violet = { slug: 'whisper-micro-heated-purple-716770050205', label: 'Calor Violeta' }
const sets = [
  {
    id: 'doble', name: 'Doble tentación', price: 717, copy: 'Del calor suave a un ritmo más intenso.',
    parts: [violet, { slug: 'teardrop-716770064714', label: 'Gota Violeta' }],
  },
  {
    id: 'fresa', name: 'Mi primera vez', price: 615, copy: 'Un toque de calor y un beso de fresa.',
    parts: [violet, { slug: 'wet-flavored-lubricant-strawberry-3-1-oz-716222264044', label: 'Besos de Fresa' }],
  },
  {
    id: 'sandia', name: 'Noche para dos', price: 675, copy: 'Tres formas de jugar por turnos. ¿Quién empieza?',
    parts: [
      { slug: 'shane-s-world-finger-tingler-pink-716770088536', label: 'Entre Dedos' },
      { slug: 'mini-masgr-w-4-attchmt-red-716770091802', label: 'Cuatro Caricias' },
      { slug: '1-fl-oz-wet-juicy-watermelon-f-716222215084', label: 'Beso de Sandía' },
    ],
  },
]

type Line = { slug: string; quantity: number; price?: number; unitPrice?: number }
const cents = (price: number) => Math.round(price * 100)

// Los dos primeros paquetes solo comparten una pieza. Se reserva primero para el mayor ahorro.
export function bundleSavings(items: Line[]) {
  const left = new Map<string, number>()
  const prices = new Map<string, number>()
  for (const i of items) {
    left.set(i.slug, (left.get(i.slug) || 0) + i.quantity)
    prices.set(i.slug, cents(i.unitPrice ?? i.price ?? 0))
  }
  const candidates = sets.map(set => ({
    ...set, saving: set.parts.reduce((n, p) => n + (prices.get(p.slug) || 0), 0) - cents(set.price),
  })).sort((a,b) => b.saving - a.saving)
  const applied = []
  let discount = 0
  for (const set of candidates) {
    const count = Math.min(...set.parts.map(p => left.get(p.slug) || 0))
    if (count < 1 || set.saving <= 0) continue
    for (const p of set.parts) left.set(p.slug, left.get(p.slug)! - count)
    discount += count * set.saving
    applied.push({ id:set.id, name:set.name, count, amount:count * set.saving / 100 })
  }
  return { discount:discount / 100, applied, left }
}

export function availableBundles(find: (slug: string) => Product | undefined) {
  return sets.flatMap(set => {
    const pieces = set.parts.flatMap(part => {
      const p = find(part.slug)
      if (!p || p.agotado || !p.images?.[0] || !Number.isFinite(p.price) || p.price <= 0) return []
      const { slug, name, price, emoji, bg } = p
      return [{ ...part, photo: p.images[0], item: { slug, name, price, emoji, bg } }]
    })
    const regular = pieces.reduce((n,p) => n + cents(p.item.price), 0) / 100
    if (pieces.length !== set.parts.length || regular <= set.price) return []
    return [{ id:set.id, name:set.name, copy:set.copy, price:set.price, regular, pieces }]
  })
}

type Bundle = ReturnType<typeof availableBundles>[number]
export function bundleOffer(bundle: Bundle, cart: Line[]) {
  const current = bundleSavings(cart)
  const included = current.applied.some(p => p.id === bundle.id)
  const missing = included ? [] : bundle.pieces.filter(p => !current.left.get(p.slug))
  const added = missing.map(p => ({ ...p.item, quantity:1 }))
  const after = bundleSavings([...cart, ...added])
  const extra = (added.reduce((n,p) => n + cents(p.price),0) + cents(current.discount) - cents(after.discount)) / 100
  return { ...bundle, missing, extra }
}
