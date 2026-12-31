import { bundleSavings } from './amantiBundles'
import type { Product } from '~/composables/useProducts'
import { calcularEnvio, FREE_SHIPPING_THRESHOLD } from './shipping'

// Selección editorial. El precio y la disponibilidad siempre salen del catálogo.
const extras = new Set([
  'admiral-water-based-sachet-5-ml-716770102171',
  'a-e-personal-lube-foil-2-5-ml-844477006994',
  'lociones-masaje-sunny',
  '1-fl-oz-wet-juicy-watermelon-f-716222215084',
  'first-time-luv-balls-duo-lvr-pink-716770066800',
  'pocket-exotics-vibrating-gold-bullet-716770080479',
  'buzz-long-bullet',
  'wet-flavored-lubricant-strawberry-3-1-oz-716222264044',
  'lace-eye-mask-princess-black-white',
  '3-0-fl-oz-wet-popp-n-cherry-flavored-716222215060',
  'weighted-kegel-balls-pink-716770090386',
  'whisper-micro-heated-purple-716770050205',
])

interface Basket {
  items: { slug: string; price?: number; quantity?: number }[]
  totalWithDiscount: number
  hasUnavailableItems: boolean
  coupon: unknown
}

export function shippingPick(cart: Basket, products: Product[]) {
  const subtotal = cart.totalWithDiscount
  if (!cart.items.length || cart.hasUnavailableItems || cart.coupon ||
      !Number.isFinite(subtotal) || subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return
  const existing = new Set(cart.items.map(i => i.slug))
  const cents = Math.round(subtotal * 100)
  const gap = FREE_SHIPPING_THRESHOLD * 100 - cents
  const lines = cart.items.map(i=>({...i,quantity:i.quantity??1}))
  const current = bundleSavings(lines).discount
  return products.filter(p=>extras.has(p.slug)&& !existing.has(p.slug)&& !p.agotado && p.images?.[0] && Number.isFinite(p.price) && p.price>0 && Math.round(p.price*100)>=gap)
    .map(product=>{
      const bonus=bundleSavings([...lines,{...product,quantity:1}]).discount-current
      const price=Math.round((product.price-bonus)*100)
      return {product,bonus,total:(cents+price)/100,difference:(price-calcularEnvio(subtotal)*100)/100}
    }).filter(p=>p.total>=FREE_SHIPPING_THRESHOLD)
    .sort((a,b)=>Number(b.bonus>0)-Number(a.bonus>0)||a.total-b.total)[0]
}