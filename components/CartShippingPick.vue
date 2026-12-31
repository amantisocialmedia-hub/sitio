<script setup lang="ts">
import { shippingPick } from '~/utils/shippingPick'
const props = defineProps<{ busy?: boolean }>()
const cart = useCartStore()
const { products } = useProducts()
const { closeCart } = useCartUI()
const dismissed=useState('pick-dismissed',()=> '')
const pick = computed(() => shippingPick(cart, products))
const money = (n: number) => '$' + n.toLocaleString('es-MX', { maximumFractionDigits: 2 })
function add() {
  if (!pick.value || props.busy) return
  const { slug, name, price, bg, emoji } = pick.value.product
  cart.addItem({ slug, name, price, bg, emoji })
}
</script>

<template>
  <section v-if="pick && dismissed!==pick.product.slug" class="extra" aria-label="Sugerencia para conseguir envío gratis">
    <div class="extra-kicker">Completa tu pedido</div>
    <NuxtLink :to="'/tienda/' + pick.product.slug" class="extra-link" @click="closeCart">
      <img :src="pick.product.images?.[0]" width="56" height="56" alt="" />
      <span>{{ pick.product.name }}<strong>{{ money(pick.product.price) }}</strong></span>
    </NuxtLink>
    <p>Con envío gratis, tu total sería <b>{{ money(pick.total) }}</b>.</p>
    <button type="button" :disabled="busy" @click="add">
      <template v-if="pick.difference > 0">Añadir al carrito · +{{ money(pick.difference) }} al total</template>
      <template v-else>Añadir al pedido</template>
    </button>
  <button type="button" style="background:none;color:inherit" @click="dismissed=pick.product.slug">Ahora no</button></section>
</template>

<style scoped>
.extra{background:linear-gradient(115deg,#ffe4d8,#fff1cf);border-radius:16px;padding:15px;margin:14px 0;color:#661431;text-align:left;line-height:1.35}
.extra-kicker{font:600 11px/1.4 var(--fb,sans-serif);text-transform:uppercase;letter-spacing:.11em}
.extra-link{display:flex;align-items:center;gap:12px;color:inherit;text-decoration:none;font-size:16px;margin:10px 0}
.extra-link:hover span{text-decoration:underline}
.extra-link img{object-fit:contain;background:white;border-radius:10px;flex:none}
.extra-link strong{display:block;margin-top:3px}
.extra p{font-size:14px;margin:8px 0 12px;color:inherit}
.extra button{width:100%;min-height:44px;border:none;border-radius:24px;background:#781337;color:white;font:600 14px/1.3 var(--fb,sans-serif);padding:10px 12px;cursor:pointer}
.extra button:hover{background:#58102a}
.extra button:disabled{opacity:.6;cursor:wait}
.extra :focus-visible{outline:3px solid #75133a;outline-offset:3px}
</style>
