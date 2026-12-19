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
  if (offer.missing.length && cart.coupon && !window.confirm('Al cambiar tu carrito se quitará el cupón. Puedes volver a aplicarlo antes de pagar. ¿Quieres continuar?')) return
  for (const { item } of offer.missing) cart.addItem(item)
  window.dispatchEvent(new CustomEvent('cart:add'))
}
</script>

<template>
  <section v-if="offers.length" id="hoy-se-antoja" aria-labelledby="antojo-title" class="antojos">
    <header>
      <h2 id="antojo-title">Hoy se <em>antoja.</em></h2>
      <span>Paquetes exclusivos de Amanti</span>
    </header>
    <div class="sets">
      <article v-for="set in offers" :key="set.id" :class="set.id">
        <div class="still" aria-hidden="true">
          <div class="arrangement">
            <span v-for="piece in set.pieces" :key="piece.slug" :class="['shot',piece.art]">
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
              <small v-if="!set.missing.includes(piece)">En tu carrito</small>
            </li>
          </ul>
          <div class="buy">
            <strong>{{ money(set.price) }} <small>MXN</small></strong>
            <button type="button" @click="add(set.id)">
              <template v-if="!set.missing.length">Ver carrito</template>
              <template v-else-if="set.missing.length < set.pieces.length">Completar por {{ money(set.extra) }}</template>
              <template v-else>Añadir paquete</template>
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
.fresa{--light:#f9f1ff;--base:#e3cbfa;--rim:#b699e0}
.sandia{--light:#fff8e9;--base:#ffc8ad;--rim:#f1987d}
.cereza{--light:#fff3f9;--base:#f9bcd0;--rim:#df87ac}
.still{position:relative;overflow:hidden;isolation:isolate;aspect-ratio:1.65;background:radial-gradient(ellipse at 54% 85%,#fff9,transparent 43%),linear-gradient(135deg,var(--base),var(--light) 48%,var(--base))}
.still:before,.still:after{content:"";position:absolute;inset:14% 17% -40%;border-radius:50%;transform:rotate(-28deg);box-shadow:inset 3px 1px 4px white,inset -4px 1px 6px var(--rim),0 6px 16px #69244618}
.still:after{inset:84% 6% -9%;background:linear-gradient(100deg,#fff2,#fffa,#fff1);transform:none}
.arrangement{position:absolute;inset:0;z-index:1}
:global(html.discreet) .arrangement{filter:blur(15px)}
.shot{height:100%;aspect-ratio:1;position:absolute;top:0;left:50%;transform:translateX(-50%) rotate(var(--r,0deg));mix-blend-mode:multiply;filter:drop-shadow(4px 8px 5px #49133228)}
.shot img{position:absolute;display:block;max-width:none;height:auto}
.violet{left:39%;--r:-11deg;}
.violet img{width:136%;left:-57%;top:-32%;clip-path:inset(36% 5% 12% 65%)}
.berry{left:65%;--r:11deg}
.berry img{width:91%;left:5%;top:6%;clip-path:polygon(37.5% 9.6%,56% 8.4%,62.3% 12%,62.3% 89.7%,43.4% 91.4%,37.5% 84%)}
.sandia .violet{left:30%;--r:-14deg}
.melon{left:53%;--r:5deg}
.melon img{width:108%;left:-3%;top:-4%;clip-path:inset(13% 43.2% 12% 42.2% round 4% 4% 7% 7%)}
.sunny{left:70%;top:11%;height:89%;--r:13deg}
.sunny img{width:119%;left:-8%;top:-29%;clip-path:polygon(42.5% 33.3%,55.5% 33%,55.5% 39.4%,58% 40.5%,58% 62.2%,57% 63.3%,40.5% 63.3%,39.5% 62%,40% 41%,42.5% 39%)}
.pink{left:38%;--r:-14deg;}
.pink img{width:185%;left:-92%;top:-70%;clip-path:inset(46% 18% 13% 72%)}
.cherry{left:61%;--r:12deg}
.cherry img{width:144%;left:-10%;top:-38%;clip-path:polygon(35.6% 36%,36.5% 35.3%,47% 35.3%,48% 36%,48% 44.5%,48.4% 45%,47.1% 84%,46.4% 85.4%,36% 85.4%,35.5% 84%,35.6% 44%)}
.count{position:absolute;top:14px;left:14px;z-index:2;background:#fffc;color:#710b2a;padding:6px 12px;border-radius:40px;font:600 12px Arial,sans-serif}
.details{padding:clamp(16px,1.6vw,24px);display:flex;flex:1;flex-direction:column}
.details h3{font-size:clamp(26px,2.1vw,32px)}
.details p{font:italic 16px/1.4 Georgia,serif;margin:8px 0 13px;color:#78404e}
.details ul{list-style:none;margin:0 0 18px;padding:0;font:14px/1.6 Arial,sans-serif}
.details li{padding:2px 0}
.details a{color:inherit;text-decoration:underline;text-decoration-color:#710b2a40;text-underline-offset:3px}
.details a:hover{text-decoration-color:currentColor}
.buy{margin-top:auto;padding-top:14px;border-top:1px solid #710b2a22}
.buy strong{font:600 23px Georgia,serif}
.buy small{font:11px Arial,sans-serif}
.buy button{background:#710b2a;border:0;color:white;font:600 14px Arial,sans-serif;padding:0 18px;min-height:44px;cursor:pointer;border-radius:28px}
.buy button:hover{background:#a52046}
@media(max-width:960px) and (min-width:761px){.sets{grid-template-columns:repeat(3,minmax(0,1fr))}.buy button{width:100%}}
@media(max-width:760px){.sets{grid-template-columns:1fr}.details h3{font-size:28px}.antojos header{display:grid}.still{max-height:290px}.antojos{scroll-margin-top:86px}}
</style>
