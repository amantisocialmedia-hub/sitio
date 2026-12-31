<script setup lang="ts">
import { FREE_SHIPPING_THRESHOLD } from '~/utils/shipping'
const {products}=useProducts()
const cart = useCartStore()
const peso = (n: number) => '$ ' + n.toLocaleString('es-MX', { maximumFractionDigits: 2 })
const { open, openCart, closeCart } = useCartUI()

// Umbral de envío gratis: fuente única en el store (mismo que /carrito).
const remaining = computed(() => cart.freeShippingRemaining)
const pct = computed(() => Math.min(100, (cart.totalWithDiscount / FREE_SHIPPING_THRESHOLD) * 100))

function onAdd() { cart.refreshPrices?.(); openCart() }
const drawer=ref<HTMLElement|null>(null)
let previous:HTMLElement|null=null
function onKey(e:KeyboardEvent){
  if(!open.value || !drawer.value)return
  if(e.key==='Escape')closeCart()
  if(e.key!=='Tab')return
  const controls=Array.from(drawer.value.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')).filter(el=>el.getClientRects().length)
  const first=controls[0],last=controls[controls.length-1]
  if(!first)return
  if(!drawer.value.contains(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
    e.preventDefault()
    ;(e.shiftKey?last:first).focus()
  }
}

onMounted(() => {
  window.addEventListener('cart:add', onAdd)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('cart:add', onAdd)
  window.removeEventListener('keydown', onKey)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})
watch(open,async v=>{
  if(typeof document==='undefined')return
  document.body.style.overflow=v?'hidden':''
  if(v){
    previous=document.activeElement as HTMLElement|null
    await nextTick()
    if(open.value)drawer.value?.querySelector<HTMLButtonElement>('.cd-x')?.focus({preventScroll:true})
  }else{
    previous?.focus({preventScroll:true})
    previous=null
  }
})
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="cdrawer">
        <div v-if="open" class="cdrawer-wrap" ref="drawer" role="dialog" aria-modal="true" aria-label="Tu carrito">
          <div class="cdrawer-bg" @click="closeCart"></div>
          <aside class="cdrawer">
            <header class="cd-head">
              <h3>Tu carrito <span v-if="cart.totalItems">({{ cart.totalItems }})</span></h3>
              <button class="cd-x" @click="closeCart" aria-label="Cerrar">✕</button>
            </header>

            <div v-if="!cart.isEmpty" class="cd-ship" aria-live="polite">
              <p v-if="remaining > 0"><b>Envío gratis desde ${{ FREE_SHIPPING_THRESHOLD }}</b>. Te faltan {{ peso(remaining) }}.</p>
              <p v-else>¡Ya tienes <b>envío gratis</b>!</p>
              <div class="cd-track"><div class="cd-fill" :style="{ width: pct + '%' }"></div></div>
            </div>

            <div v-if="cart.isEmpty" class="cd-empty">
              
              <p>Tu carrito está vacío.</p>
              <NuxtLink to="/tienda" class="btn" @click="closeCart">Ir a la tienda</NuxtLink>
            </div>

            <template v-else>
              <div class="cd-items">
                <TransitionGroup name="cdrow">
                  <div v-for="i in cart.items" :key="i.slug" class="cd-item">
                    <div class="cd-th" :style="{ background: i.bg }"><img :src="products.find(p=>p.slug===i.slug)?.images?.[0]" alt="" style="width:100%;height:100%;object-fit:contain"/></div>
                    <div class="cd-info">
                      <NuxtLink :to="`/tienda/${i.slug}`" class="cd-name" @click="closeCart">{{ i.name }}</NuxtLink>
                      <div class="cd-line">
                        <div class="cqty">
                          <button @click="cart.updateQuantity(i.slug, i.quantity - 1)" aria-label="Quitar uno">−</button>
                          <span>{{ i.quantity }}</span>
                          <button @click="cart.updateQuantity(i.slug, i.quantity + 1)" aria-label="Agregar uno">+</button>
                        </div>
                        <span class="cd-price">{{ peso(i.price * i.quantity) }}</span>
                      </div>
                    </div>
                    <button class="cd-rm" @click="cart.removeItem(i.slug)"  :aria-label="`Quitar ${i.name}`">✕</button>
                  </div>
                </TransitionGroup>
                <CartShippingPick />
              </div>

              <footer class="cd-foot">
                
                <div class="cd-sub" v-for="offer in cart.bundles.applied" :key="offer.id">Paquete · {{offer.name}} × {{offer.count}}</div><div class="cd-sub"><span>Productos</span><span>{{ peso(cart.totalWithDiscount) }}</span></div>
                <div class="cd-sub"><span>Envío</span><span>{{ cart.freeShipping ? 'Gratis' : peso(cart.shippingCost) }}</span></div>
                <div class="cd-sub cd-total"><span>Total</span><span>{{ peso(cart.totalToPay) }}</span></div>
                <NuxtLink to="/carrito" class="btn magenta block" @click="closeCart">Continuar con mi compra</NuxtLink>
                <button class="btn outline block" @click="closeCart">Seguir comprando</button>
              </footer>
            </template>
          </aside>
        </div>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>

<style scoped>
.cdrawer{font:14px/1.42 system-ui,sans-serif;background:#fffcf8;color:#54162c;overflow:auto;overscroll-behavior:contain}
.cd-head{padding:10px 16px}
.cd-head h3{font-size:22px;letter-spacing:-.4px;text-transform:none}
.cd-ship{background:#ffefe6;padding:12px 16px}
.cd-track{height:5px}.cd-fill{background:linear-gradient(90deg,#911934,#fa7146)}
.cd-items{padding:0 16px;min-height:120px;overscroll-behavior:contain}
.cd-item{position:relative;gap:10px;align-items:center;padding:12px 0}
.cd-th{width:54px;height:68px;border-radius:12px;overflow:hidden}
.cd-name{padding-right:32px;overflow-wrap:anywhere;font:600 14px/1.35 system-ui,sans-serif}
.cd-rm{position:absolute;right:-4px;top:4px;width:36px;height:36px;color:#852440}
.cd-line{flex-wrap:wrap;gap:6px}
.cd-price{white-space:nowrap;font:650 15px system-ui,sans-serif}
.cqty{border-radius:22px;background:white}.cqty span{width:24px}.cqty button{width:36px;height:36px}
.cd-foot{padding:12px 16px calc(8px + env(safe-area-inset-bottom))}
.cd-sub{font:14px/1.4 system-ui,sans-serif;margin-bottom:4px}
.cd-total{font-size:17px;font-weight:650}
.cd-foot .btn{background:#771435;border:none;border-radius:28px;font:600 14px/1.2 system-ui,sans-serif;min-height:44px;padding:12px;margin-top:6px}
.cd-foot .outline{background:transparent;color:#771435;margin-top:0}
.cdrawer :focus-visible{outline:2px solid #971835;outline-offset:2px}
@media(max-width:480px){.cdrawer{width:96%;border-radius:20px 0 0 20px}}
@media(max-height:520px){.cd-items{flex:none;overflow:visible}.cd-head{position:sticky;top:0;background:#fffcf8;z-index:2}}
</style>
