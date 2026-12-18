<script setup lang="ts">
defineProps<{ compact?: boolean }>()
const { getBySlug, peso } = useProducts()
const picks = [
  ['buzz-long-bullet', 'Algo sencillo', 'Punta redondeada y vibración constante para quien prefiere un solo ritmo.'],
  ['horny-honey-pleasure-wand-light-vibe-7-function-818631024780', 'Cambiar de ritmo', 'Varita con siete funciones y mango para dirigir el masaje.'],
  ['whisper-micro-heated-purple-716770050205', 'Un toque de calor', 'Bala con calor, dos velocidades y control con cable.'],
].flatMap(([slug, label, detail]) => {
  const product = getBySlug(slug)
  return product && !product.agotado && product.price > 0 && Math.round(product.price) < 400
    ? [{ product, label, detail }] : []
}).sort((a, b) => a.product.price - b.product.price)
</script>

<template>
  <div v-if="picks.length >= 2" class="starter">
    <NuxtLink v-if="compact" class="shortcut" to="/blog/guia-para-principiantes#elige">
      <span>¿Tu primera vez? <strong>Compara opciones desde {{ peso(picks[0].product.price) }} MXN</strong></span>
      <span class="go">Ver guía →</span>
    </NuxtLink>
    <section v-else id="elige" aria-labelledby="starter-title">
      <small>A TU RITMO</small>
      <h2 id="starter-title">¿Qué vibrador elegir por menos de $400 MXN?</h2>
      <NuxtLink v-for="{ product, label, detail } in picks" :key="product.slug" class="choice" :to="'/tienda/' + product.slug">
        <img v-if="product.images?.[0]" :src="product.images[0]" alt="" width="88" height="88">
        <span><strong>{{ label }}</strong><br>{{ detail }}<br><span class="model">{{ product.name }} →</span></span>
        <b>{{ peso(product.price) }}</b>
      </NuxtLink>
      <p>Precios antes del envío. Tu pedido llega en una caja sin logotipos. <NuxtLink to="/envios">Consulta costos y plazos de entrega</NuxtLink>.</p>
    </section>
  </div>
</template>

<style scoped>
.starter{color:#710b2a;max-width:1100px;margin:0 auto}
.shortcut,.choice{display:flex;align-items:center;gap:18px;color:inherit;text-decoration:none}
.shortcut{justify-content:center;padding:15px 20px;background:linear-gradient(100deg,#f6e4f3,#ffe5dc);text-align:center;border-radius:14px;margin:0 16px}
.go,.model{text-decoration:underline;text-underline-offset:4px;font-weight:600}
.go,.choice b{white-space:nowrap}
section{scroll-margin-top:135px;margin:26px 0;padding:24px;background:#fff6f1;border-radius:18px}
small{letter-spacing:.18em}
h2{margin:8px 0 20px;font-size:clamp(24px,3vw,32px);line-height:1.2}
.choice{padding:18px 0;border-top:1px solid #710b2a30;line-height:1.5}
.choice img{object-fit:contain;border-radius:12px;background:white;flex:none}
.choice b{margin-left:auto;font-size:20px}
.choice strong{font-size:19px}
.choice:hover .model,.shortcut:hover .go{color:#ae2549}
p{font-size:15px;margin-bottom:0}
p a{color:inherit;text-decoration:underline}
@media(max-width:620px){.shortcut{flex-direction:column;gap:6px}.shortcut strong{display:block}section{padding:16px}.choice{display:grid;grid-template-columns:64px 1fr;gap:8px 14px}.choice img{width:64px;height:64px}.choice>span{grid-column:2;grid-row:1/3}.choice b{grid-column:1;margin:auto;font-size:16px}}
</style>
