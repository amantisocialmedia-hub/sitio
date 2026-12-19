import { describe, expect, it } from 'vitest'
import { shippingPick } from '~/utils/shippingPick'
import { useProducts } from '~/composables/useProducts'
import { createPinia, setActivePinia } from 'pinia'
import { useCartStore } from '~/stores/cart'

const { products } = useProducts()
const basket = { items: [{ slug: 'a' }], totalWithDiscount: 505, hasUnavailableItems: false, coupon: null }
describe('Sugerencias de envío', () => {
  it('incluye el ahorro de envío en la diferencia real', () => {
    const pick = shippingPick(basket, products)!
    expect(pick.product.slug).toBe('lociones-masaje-sunny')
    expect(pick.total).toBe(604)
    expect(pick.difference).toBe(19)
  })
  it('coincide con el total del carrito al añadir y se oculta después', () => {
    setActivePinia(createPinia())
    const cart = useCartStore()
    cart.items = [{slug:'a', name:'A', quantity:1, price:505, emoji:'', bg:''}]
    const before = cart.totalToPay
    const pick = shippingPick(cart, products)!
    const {slug,name,price,emoji,bg} = pick.product
    cart.addItem({slug,name,price,emoji,bg})
    expect(cart.totalToPay).toBe(pick.total)
    expect(cart.totalToPay-before).toBe(pick.difference)
    expect(cart.shippingCost).toBe(0)
    expect(shippingPick(cart, products)).toBeUndefined()
  })
  it('si el producto cuesta menos que el envío, el total disminuye', () => {
    expect(shippingPick({...basket,totalWithDiscount:580},products)).toMatchObject({difference:-45,total:615})
  })
  it('evita sugerir artículos repetidos y agotados', () => {
    const item = shippingPick(basket, products)!.product
    expect(shippingPick({...basket,items:[item]},[item])).toBeUndefined()
    expect(shippingPick(basket,[{...item,agotado:true}])).toBeUndefined()
    expect(shippingPick(basket,[{...item,images:[]}])).toBeUndefined()
  })
  it.each([{items:[]},{hasUnavailableItems:true},{coupon:{discount:10}},{totalWithDiscount:600},{totalWithDiscount:900},{totalWithDiscount:10}])('no ofrece recomendaciones si no corresponde %o', patch => {
    expect(shippingPick({...basket,...patch}, products)).toBeUndefined()
  })
})
