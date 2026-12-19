import { describe, expect, it, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useProducts } from '~/composables/useProducts'
import { useCartStore } from '~/stores/cart'
import { availableBundles, bundleOffer } from '~/utils/amantiBundles'

const { getBySlug } = useProducts()
const sets = availableBundles(getBySlug)
beforeEach(() => setActivePinia(createPinia()))
describe('Hoy se antoja', () => {
  it('muestra tres combinaciones con sus componentes', () => {
    expect(sets.map(s => s.id)).toEqual(['fresa','sandia','cereza'])
    expect(sets.map(s => s.pieces.length)).toEqual([2,3,2])
  })
  it.each([0,1,2])('añade solo las piezas faltantes del paquete %s', i => {
    const cart = useCartStore()
    const set = sets[i]
    cart.addItem(set.pieces[0].item)
    const old = cart.totalPrice
    const offer = bundleOffer(set, cart.items)
    expect(offer.extra).toBe(offer.price-old)
    for (const p of offer.missing) cart.addItem(p.item)
    expect(cart.totalPrice).toBe(offer.price)
    expect(cart.items.every(p => p.quantity===1)).toBe(true)
    expect(bundleOffer(set, cart.items).missing).toHaveLength(0)
  })
  it.each([undefined,{agotado:true},{images:[]},{price:0}])('oculta el paquete incompleto (%o)', patch => {
    const list=availableBundles(slug=>slug===sets[0].pieces[0].slug ?
      (patch ? {...getBySlug(slug)!,...patch} : undefined) : getBySlug(slug))
    expect(list.map(s=>s.id)).toEqual(['cereza'])
  })
  it('actualiza el total al cambiar un precio', () => {
    const list=availableBundles(slug=>slug===sets[0].pieces[0].slug ?
      {...getBySlug(slug)!,price:10} : getBySlug(slug))
    expect(bundleOffer(list[0],[]).price).toBe(10+sets[0].pieces[1].item.price)
  })
})
