import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import productsData from '~/data/products.json'
import { useCartStore } from '~/stores/cart'
import { priceBySlug, resolveItems, computeTotal } from '~/server/utils/orderItems'
import { armarPurchaseUnit } from '~/server/utils/paypal'
import { CAMPANA, precioVigente } from '~/utils/campana'

beforeEach(() => setActivePinia(createPinia()))
describe('precios base con envío vigente', () => {
  it('actualiza carritos guardados con 20% y coincide con el servidor en todo el catálogo', () => {
    expect(CAMPANA.activa).toBe(false)
    const cart = useCartStore()
    const products = productsData.products
    expect(products.length).toBeGreaterThan(0)
    cart.items = products.map(p => ({slug:p.slug,name:p.name,price:Math.round(p.price * 0.8),quantity:1,emoji:'',bg:''}))
    cart.refreshPrices()
    products.forEach((p,i) => {
      expect(precioVigente(p.price)).toBe(p.price)
      expect(priceBySlug[p.slug]).toBe(p.price)
      expect(cart.items[i].price).toBe(p.price)
    })
  })
  it.each([
    [497,1,497,80,577],
    [497,3,1491,0,1491],
    [1213,1,1213,0,1213],
  ])('base %s × %s: actualiza carrito y cobra precio base con envío correcto', (base,quantity,subtotal,shipping,total) => {
    const p = productsData.products.find(p => p.price === base && !('agotado' in p && p.agotado))!
    expect(p).toBeDefined()
    const cart = useCartStore()
    const oldPrice = Math.round(base * 0.8)
    cart.items = [{slug:p.slug,name:p.name,price:oldPrice,quantity,emoji:'',bg:''}]
    cart.refreshPrices()
    const items = resolveItems([{slug:p.slug,price:oldPrice,quantity}])
    expect(computeTotal(items)).toBe(subtotal)
    expect(cart.totalPrice).toBe(subtotal)
    expect(cart.shippingCost).toBe(shipping)
    expect(cart.totalToPay).toBe(total)
    const unit = armarPurchaseUnit({
      id:'campaign-off-test',items,
      discount:0,shippingCost:shipping,total,shippingAddress:null,
    })
    expect(unit.amount.value).toBe(total.toFixed(2))
    expect(unit.amount.breakdown.item_total.value).toBe(subtotal.toFixed(2))
    expect(Number(unit.amount.breakdown.shipping?.value || 0)).toBe(shipping)
  })
})
