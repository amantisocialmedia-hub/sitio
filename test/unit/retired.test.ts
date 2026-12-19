import { it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCartStore } from '~/stores/cart'
import { resolveItems } from '~/server/utils/orderItems'
import { useProducts } from '~/composables/useProducts'
const retired = [
  "admiral-erect-sta-hard-serum",
  "super-load-delay-spray-10-ml",
  "fire-ant-delay-spray-10-ml",
  "sta-hard-crema-1-5-oz",
  "sta-hard-crema-0-5-oz",
  "extra-maximum-delay-lubricant",
  "sunny-side-up-retardante-1-oz",
  "dickalicious-pina-colada",
  "orgasmix-gel-intensificador",
  "feminine-arousal-gel-cereza",
  "after-dark-spray-retardante-melon",
  "pink-pussycat-honey",
  "royal-honey-vip",
  "rocco-plus-5000",
  "ibiza-woman-1250",
  "ae-tightening-serum-1-oz-844477015040"
]
it.each(retired)('impide la compra de %s también en carritos guardados', slug => {
  setActivePinia(createPinia())
  const cart = useCartStore()
  const item = { slug, name: slug, price: 100, emoji: '', bg: '', quantity: 1 }
  expect(useProducts().getBySlug(slug)).toBeFalsy()
  expect(cart.addItem(item)).toBe(false)
  cart.items = [item]
  expect(cart.hasUnavailableItems).toBe(true)
  expect(() => cart.whatsappOrderUrl()).toThrow(/agotados/)
  expect(() => resolveItems([item])).toThrow(/inválido/)
})
