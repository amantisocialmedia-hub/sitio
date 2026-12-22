import { describe, expect, it, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useProducts } from '~/composables/useProducts'
import { useCartStore } from '~/stores/cart'
import { resolveItems } from '../../server/utils/orderItems'
import { availableBundles, bundleOffer, bundleSavings } from '~/utils/amantiBundles'

const { getBySlug } = useProducts()
const sets = availableBundles(getBySlug)
beforeEach(() => setActivePinia(createPinia()))
describe('Hoy se antoja', () => {
  it('muestra tres combinaciones con sus componentes', () => {
    expect(sets.map(s => s.id)).toEqual(['doble','fresa','sandia'])
    expect(sets.map(s => s.pieces.length)).toEqual([2,2,3])
  })
  it.each([0,1,2])('añade solo las piezas faltantes del paquete %s', i => {
    const cart = useCartStore()
    const set = sets[i]
    cart.addItem(set.pieces[0].item)
    const old = cart.totalPrice
    const offer = bundleOffer(set, cart.items)
    expect(offer.extra).toBe(offer.price-old)
    for (const p of offer.missing) cart.addItem(p.item)
    expect(cart.totalPrice).toBe(offer.regular)
    expect(cart.totalToPay).toBe([717,615,675][i])
    expect(cart.shippingCost).toBe(0)
    const resolved = resolveItems(cart.items.map(item => ({ ...item, price:1 })))
    expect(bundleSavings(resolved).discount).toBe([40,10,24][i])
    expect(cart.items.every(p => p.quantity===1)).toBe(true)
    expect(bundleOffer(set, cart.items).missing).toHaveLength(0)
  })
  it.each([undefined,{agotado:true},{images:[]},{price:0}])('oculta el paquete incompleto (%o)', patch => {
    const list=availableBundles(slug=>slug===sets[0].pieces[0].slug ?
      (patch ? {...getBySlug(slug)!,...patch} : undefined) : getBySlug(slug))
    expect(list.map(s=>s.id)).toEqual(['sandia'])
  })
  it('oculta ofertas que ya no suponen ahorro', () => {
    const list=availableBundles(slug=>slug===sets[0].pieces[0].slug ?
      {...getBySlug(slug)!,price:10} : getBySlug(slug))
    expect(list.map(s=>s.id)).toEqual(['sandia'])
  })
  it('elige el mayor ahorro y reserva cada pieza una sola vez', () => {
    const cart = useCartStore()
    const [v,g] = sets[0].pieces
    const f = sets[1].pieces[1]
    for(const p of [v,f,g]) cart.addItem(p.item)
    expect(cart.discount).toBe(40)
    expect(bundleOffer(sets[1],cart.items).extra).toBe(350)
    cart.addItem(v.item)
    expect(cart.totalToPay).toBe(717+615)
    cart.addItem(g.item)
    expect(cart.discount).toBe(80)
    cart.removeItem(g.slug)
    expect(cart.discount).toBe(10)
    cart.removeItem(v.slug)
    expect(cart.totalToPay).toBe(265+80)
  })
})
