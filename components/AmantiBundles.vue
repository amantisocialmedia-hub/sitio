<script setup lang="ts">
import { availableBundles, bundleOffer } from '~/utils/amantiBundles'
const { getBySlug } = useProducts()
const cart = useCartStore()
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const money = (value: number) => '$' + value.toLocaleString('es-MX', { maximumFractionDigits: 2 })
const offers = computed(() => availableBundles(getBySlug).map(set => bundleOffer(set, mounted.value ? cart.items : [])))
function add(id: string) {
  const offer = offers.value.find(o => o.id === id)
  if (!offer || offer.missing.some(p => cart.isUnavailable(p.slug))) return
  if (offer.missing.length && cart.coupon && !window.confirm('Al cambiar tu carrito se quitará el cupón. Los descuentos de paquete no se combinan con cupones. ¿Quieres continuar?')) return
  for (const { item } of offer.missing) cart.addItem(item)
  window.dispatchEvent(new CustomEvent('cart:add'))
}
</script>

<template>
  <section v-if="offers.length" id="hoy-se-antoja" aria-labelledby="antojo-title" class="antojos">
    <header>
      <h2 id="antojo-title">Hoy se <em>antoja.</em></h2>
      <span>El ahorro se aplica automáticamente en tu carrito.</span>
    </header>
    <div class="sets">
      <article v-for="set in offers" :key="set.id" :class="set.id">
        <div class="still" aria-hidden="true">
          <div class="arrangement">
            <span v-for="piece in set.pieces" :key="piece.slug" class="shot">
              <img :src="piece.photo" loading="lazy" alt="" />
            </span>
          </div>
          <span class="count">{{ set.pieces.length }} piezas</span>
        </div>
        <div class="details">
          <h3>{{ set.name }}</h3>
          <p>{{ set.copy }}</p>
          <ul>
            <li v-for="piece in set.pieces" :key="piece.slug">
              <NuxtLink :to="'/tienda/' + piece.slug">{{ piece.label }}</NuxtLink>
              <small>{{ !set.missing.includes(piece) ? 'En tu carrito' : money(piece.item.price) }}</small>
            </li>
          </ul>
          <div class="saving">Por separado <s>{{ money(set.regular) }}</s> · Ahorras {{ money(set.regular - set.price) }}</div>
          <div class="buy">
            <strong>{{ money(set.price) }} <small>MXN</small></strong>
            <button type="button" @click="add(set.id)">
              <template v-if="!set.missing.length">Ver carrito</template>
              <template v-else-if="set.missing.length < set.pieces.length">Completar por {{ money(set.extra) }}</template>
              <template v-else-if="set.extra === set.price">Añadir paquete</template>
              <template v-else>Añadir por {{ money(set.extra) }}</template>
            </button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.antojos{scroll-margin-top:110px;margin:clamp(38px,5vw,68px) 0;color:#710b2a}
.antojos header,.buy,.details li{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.antojos header{margin-bottom:20px;align-items:baseline}
.antojos h2,.antojos h3{color:inherit;font:400 clamp(34px,3.1vw,45px)/1.1 Georgia,serif;letter-spacing:-.045em;margin:0;text-transform:none}
.antojos em{color:#bc3153}
.antojos header span{font:15px Georgia,serif}
.sets{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:clamp(14px,1.6vw,22px)}
.sets article{border-radius:20px;overflow:hidden;background:white;display:flex;flex-direction:column;border:1px solid #70163212}
.doble{--light:#f9f1ff;--base:#e3cbfa;--rim:#b699e0}
.fresa{--light:#fff0f3;--base:#ffd6e0;--rim:#ef9aaa}
.sandia{--light:#fff8e9;--base:#ffc8ad;--rim:#f1987d}
.still{position:relative;overflow:hidden;isolation:isolate;aspect-ratio:1.65;background:radial-gradient(ellipse at 54% 85%,#fff9,transparent 43%),linear-gradient(135deg,var(--base),var(--light) 48%,var(--base))}
.still:before,.still:after{content:"";position:absolute;inset:14% 17% -40%;border-radius:50%;transform:rotate(-28deg);box-shadow:inset 3px 1px 4px white,inset -4px 1px 6px var(--rim),0 6px 16px #69244618}
.still:after{inset:84% 6% -9%;background:linear-gradient(100deg,#fff2,#fffa,#fff1);transform:none}
.arrangement{position:absolute;inset:12% 4% 9%;z-index:1;display:flex;align-items:center;justify-content:center}
:global(html.discreet) .arrangement{filter:blur(15px)}
.shot{display:grid;place-items:center;min-width:0;width:47%;height:100%;mix-blend-mode:multiply}
.shot img{width:100%;height:100%;min-height:0;object-fit:contain}
.shot:first-child{transform:rotate(-7deg)}
.shot:last-child{transform:rotate(7deg)}
.saving{margin-top:auto;padding-bottom:10px;font:14px/1.4 Arial,sans-serif;color:#8c2b47}
.count{position:absolute;top:14px;left:14px;z-index:2;background:#fffc;color:#710b2a;padding:6px 12px;border-radius:40px;font:600 12px Arial,sans-serif}
.details{padding:clamp(16px,1.6vw,24px);display:flex;flex:1;flex-direction:column}
.details h3{font-size:clamp(26px,2.1vw,32px)}
.details p{font:italic 16px/1.4 Georgia,serif;margin:8px 0 13px;color:#78404e}
.details ul{list-style:none;margin:0 0 18px;padding:0;font:14px/1.6 Arial,sans-serif}
.details li{padding:2px 0}
.details a{color:inherit;text-decoration:underline;text-decoration-color:#710b2a40;text-underline-offset:3px}
.details a:hover{text-decoration-color:currentColor}
.buy{margin-top:0;padding-top:14px;border-top:1px solid #710b2a22}
.buy strong{font:600 23px Georgia,serif}
.buy small{font:11px Arial,sans-serif}
.buy button{background:#710b2a;border:0;color:white;font:600 14px Arial,sans-serif;padding:0 18px;min-height:44px;cursor:pointer;border-radius:28px}
.buy button:hover{background:#a52046}
@media(max-width:960px) and (min-width:761px){.sets{grid-template-columns:repeat(2,minmax(0,1fr))}.buy button{width:100%}}
@media(max-width:760px){.sets{grid-template-columns:1fr}.details h3{font-size:28px}.antojos header{display:grid}.still{max-height:290px}.antojos{scroll-margin-top:86px}}
</style>
