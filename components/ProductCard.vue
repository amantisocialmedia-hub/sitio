<script setup lang="ts">
import type { Product } from '~/composables/useProducts'
const props = defineProps<{ product: Product; isNew?: boolean; priority?: boolean }>()
const cart = useCartStore()
const wishlist = useWishlistStore()
const styles: Record<string, { tone: string; title: string; detail: string; image?: number }> = {
  'rosa-loving-joy': { tone: 'rose', title: 'Rosa Loving Joy', detail: '10 modos de succión', image: 1 },
  'whisper-micro-heated-purple-716770050205': { tone: 'violet', title: 'Calor Violeta', detail: 'Calor y 2 velocidades' },
  'ultra-power-bullet-8': { tone: 'mint', title: 'Pulso Turquesa', detail: '12 programas y control por app' },
  'ovo-s2': { tone: 'pink', title: 'OVO S2', detail: '7 modos y carga USB' },
}
const look = computed(() => styles[props.product.slug])
const photo = computed(() => props.product.images?.[look.value?.image ?? 0] || props.product.images?.[0])
const tone = computed(() => look.value?.tone || ['rose','violet','mint','pink'][
  Array.from(props.product.slug).reduce((n, c) => n + c.charCodeAt(0), 0) % 4
])
const liked = ref(false)
onMounted(() => watchEffect(() => { liked.value = wishlist.has(props.product.slug) }))
const onSale = computed(() => props.product.compareAt && props.product.compareAt > props.product.price)

const justAdded = ref(false)
const popped = ref(false)

function add() {
  if (props.product.agotado) return
  cart.addItem({
    slug: props.product.slug,
    name: props.product.name,
    price: props.product.price,
    emoji: props.product.emoji,
    bg: props.product.bg,
  })
  justAdded.value = true
  setTimeout(() => (justAdded.value = false), 1200)
  if (import.meta.client) window.dispatchEvent(new CustomEvent('cart:add'))
}
function toggleWish() {
  wishlist.toggle(props.product.slug)
  popped.value = true
  setTimeout(() => (popped.value = false), 350)
}
</script>

<template>
  <div class="pcard bloom" :class="['tone-' + tone, { signature: look }]">
    <NuxtLink :to="`/tienda/${product.slug}`" class="pthumb">
      <svg class="petals" viewBox="-105 -105 210 210" aria-hidden="true">
        <ellipse v-for="n in 10" :key="n" cy="-48" rx="24" ry="49" :transform="`rotate(${n * 36})`" />
      </svg>
      <template v-if="photo">
        <NuxtImg :src="photo" :alt="product.name" class="pimg"
                 format="webp" width="500" height="500" sizes="50vw sm:33vw lg:300px"
                 :loading="priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : 'auto'"
                 :preload="priority || undefined" />
        <NuxtImg v-if="!look && product.images?.[1]" :src="product.images[1]" alt="" class="pimg pimg2"
                 format="webp" width="400" height="400" sizes="50vw sm:33vw lg:300px" loading="lazy" />
      </template>
      <span v-else class="d">{{ product.emoji }}</span>
      <span v-if="product.agotado" class="pbadge">Agotado</span>
      <span v-else-if="onSale" class="pbadge">Rebaja</span>
      <span v-else-if="look?.tone === 'violet' && product.featured" class="pbadge pick">✦ Selección Amanti</span>
      <span v-else-if="isNew || (look?.tone === 'rose' && product.badge === 'nuevo')" class="pbadge">Nuevo</span>
      <span v-else-if="product.hot" class="pbadge pick">Más vendido</span>
    </NuxtLink>
    <button type="button" class="pwish" :class="{ liked, pop: popped }" @click="toggleWish"
            :aria-pressed="liked" :aria-label="(liked ? 'Quitar de favoritos: ' : 'Agregar a favoritos: ') + product.name">
      <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" :fill="liked ? 'currentColor' : 'none'" stroke-linejoin="round" stroke-width="1.65">
        <path d="M12 21 3.8 13C-2 7 6 0 12 6c6-6 14 1 8.2 7Z"/>
      </svg>
    </button>
    <div class="pbody">
      <div class="pbrand">{{ product.brand }}</div>
      <h3><NuxtLink :to="`/tienda/${product.slug}`" :title="product.name">{{ look?.title || product.name }}</NuxtLink></h3>
      <p class="detail">{{ look?.detail || product.subtitle }}</p>
      <div class="buy">
        <div class="prices">
          <span v-if="onSale" class="was">{{ peso(product.compareAt) }}</span>
          <span class="now" :class="{ red: onSale }">{{ peso(product.price) }}</span>
        </div>
        <button type="button" class="btn addmini" :class="{ added: justAdded }" :disabled="product.agotado" @click="add" aria-live="polite">
          <svg v-if="!product.agotado && !justAdded" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.65">
            <path d="M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4"/>
          </svg>
          {{ product.agotado ? 'Agotado' : justAdded ? '✓ Añadido' : 'Añadir' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bloom{--tint:#ffd8cf;--petal:#f68b8e;container-type:inline-size;min-width:0;text-align:left;color:#70112f;border:1px solid #f2e6e0;border-radius:20px;box-shadow:0 8px 20px -16px #68172d40;font:14px/1.4 Arial,sans-serif}
.tone-violet{--tint:#ebddfb;--petal:#bb88dd}
.tone-mint{--tint:#d2f4ea;--petal:#65b9b0}
.tone-pink{--tint:#fce2ef;--petal:#db91b7}
.bloom .pthumb{display:grid;isolation:isolate;aspect-ratio:1.04;background:radial-gradient(ellipse at 54% 38%,#ffffffa8,transparent 68%),var(--tint)}
.petals{position:absolute;width:80%;height:auto;left:-35%;bottom:-35%;opacity:.47;fill:none;stroke:var(--petal);stroke-width:1}
.tone-violet .petals,.tone-pink .petals{left:auto;right:-40%;bottom:auto;top:-22%}
.signature .pthumb:after{content:'';position:absolute;bottom:8%;left:25%;width:50%;height:7%;background:radial-gradient(ellipse,#59153638,transparent 68%);filter:blur(3px);z-index:-1}
.bloom .pthumb .pimg{position:absolute;inset:15% auto auto 10%;width:80%;height:79%;max-width:none;max-height:none;mix-blend-mode:multiply}
.signature .pthumb .pimg{height:auto}
.signature.tone-rose .pthumb .pimg{width:77%;left:12%;top:18%;rotate:-10deg}
.signature.tone-violet .pthumb .pimg{width:125%;left:-46%;top:-24%;clip-path:inset(36% 6% 12% 65%);rotate:12deg;transform-origin:78% 60%}
.signature.tone-mint .pthumb .pimg{width:87%;left:6%;top:11%;clip-path:inset(0 0 0 39%);rotate:7deg}
.signature.tone-pink .pthumb .pimg{width:65%;left:18%;top:20%;rotate:20deg}
@media(hover:hover){.bloom:not(.signature):hover .pimg:first-of-type:has(+ .pimg2){opacity:0}}
.bloom .pbadge{left:14px;top:16px;background:#ae2948;color:white;border-radius:24px;padding:7px 11px;font:600 10px/1.25 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.bloom .pick{background:#fffaf4;color:#721037}
.bloom .pwish{right:9px;top:9px;background:#ffffffed;color:#70112f;border-radius:50%}
.pwish svg{width:21px;height:21px}
.bloom .pwish.liked{color:#b51f4b}
.bloom .pbody{padding:20px}
.bloom .pbrand{letter-spacing:.14em;font:600 10px/1.4 Arial,sans-serif;color:#905064;text-transform:uppercase;overflow-wrap:anywhere}
.bloom h3{font:400 27px/1.12 Georgia,serif;letter-spacing:-.035em;margin:7px 0;height:auto;overflow-wrap:anywhere;color:inherit}
.bloom .detail{margin:0 0 16px;color:#705961;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}

.buy{margin-top:auto;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.bloom .prices{margin:0;display:grid;white-space:nowrap}
.bloom .now{font:600 24px/1.2 Georgia,serif;letter-spacing:-.025em}
.bloom .addmini{background:#761032;gap:7px;border-radius:28px;padding:0 16px;min-height:44px;font:600 14px Arial,sans-serif;margin:0;width:auto}
.addmini svg{width:17px;height:17px}
.bloom .addmini:hover:not(:disabled){background:#ae2948}
.bloom .addmini.added{background:#246653}
.bloom .addmini:disabled{background:#eae2df;color:#67544e;opacity:1}
.bloom :focus-visible{outline:3px solid #bc4269;outline-offset:-3px}
@container (max-width:259px){
 .bloom .pbody{padding:15px 12px}
 .bloom h3{font-size:22px}
 .bloom .now{font-size:21px}
 .bloom .addmini{padding:0 11px}
 .bloom .pbadge{font-size:9px;padding:6px 8px;left:8px;top:13px}
 .bloom .pwish{right:5px;top:5px;width:36px;height:36px}
 .bloom .detail{font-size:13px}
}
@container (max-width:215px){
 .bloom .addmini{width:100%;min-height:42px}
 .bloom h3{font-size:clamp(17px,11.5cqi,21px)}
 .bloom .pbrand{font-size:9px;letter-spacing:.08em}
 .bloom .detail{font-size:12px}
 .bloom .pbadge{font-size:clamp(7px,4.6cqi,9px);letter-spacing:.03em;left:6px;top:12px;padding:5px 6px}
 .bloom .pwish{width:34px;height:34px;right:4px;top:4px}
 .pwish svg{width:17px;height:17px}
 .bloom .pbody{padding:14px 6cqi 10px}
 .bloom .pthumb{aspect-ratio:.98}
 .signature.tone-violet .pthumb .pimg{top:-20%}
}
@media(prefers-reduced-motion:reduce){.bloom:hover .pimg{transform:none}}
</style>