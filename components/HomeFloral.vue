<script setup lang="ts">
const { getBySlug } = useProducts()
const selection = [
  'whisper-micro-heated-purple-716770050205', 'rosa-loving-joy',
  'ovo-s2', 'ultra-power-bullet-8', 'lipstick-recharge-nude', 'tamina-majestic',
].flatMap(slug => {
  const item = getBySlug(slug)
  return item && !item.agotado && item.price > 0 ? [item] : []
}).slice(0, 4)
const stories = [
  { image: 'lila', title: 'Mi primera vez', subtitle: 'Guía para principiantes', slug: 'guia-para-principiantes' },
  { image: 'cerezas', title: 'Salir de la rutina', subtitle: 'Ideas para disfrutar en pareja', slug: 'juguetes-en-pareja' },
  { image: 'gota', title: 'Todo fluye mejor', subtitle: 'Guía de lubricantes', slug: 'como-elegir-tu-lubricante-intimo' },
]
</script>

<template>
  <div class="boutique">
    <section class="cover" aria-labelledby="cover-title">
      <div class="copy">
        <span class="kicker">Un momento solo para ti</span>
        <h1 id="cover-title">El arte de<br><em>consentirte.</em></h1>
        <p>Un poco de curiosidad. Mucho por descubrir.</p>
        <NuxtLink class="shop" to="/tienda">Explorar la tienda <span aria-hidden="true">→</span></NuxtLink>
      </div>
      <div class="scene">
        <img class="stage" src="/home/cristal/escena.webp" alt="" width="1448" height="1086" fetchpriority="high">
        <NuxtLink class="piece rose" to="/tienda/rosa-loving-joy"><NuxtImg src="/products/rosa-loving-joy_2.png" width="520" format="webp" alt="Rosa Loving Joy" /></NuxtLink>
        <NuxtLink class="piece aqua" to="/tienda/ultra-power-bullet-8"><NuxtImg src="/products/ultra-power-bullet-8_1.png" width="600" format="webp" alt="Pulso Turquesa" /></NuxtLink>
        <NuxtLink class="piece lilac" to="/tienda/ovo-s2"><NuxtImg src="/products/ovo-s2_1.png" width="360" format="webp" alt="OVO S2" /></NuxtLink>
      </div>
    </section>
    <StarterGuide compact class="first-time" />
    <section v-if="selection.length" class="edit" aria-labelledby="edit-title">
      <div class="title-row">
        <h2 id="edit-title">Selección <em>Amanti</em></h2>
        <NuxtLink to="/tienda">Ver todo →</NuxtLink>
      </div>
      <div class="lineup">
        <ProductCard v-for="item in selection" :key="item.slug" :product="item" />
      </div>
    </section>
    <section class="duo" aria-labelledby="duo-title">
      <div>
        <span class="kicker">En pareja</span>
        <h2 id="duo-title">El placer también<br><em>se comparte.</em></h2>
        <NuxtLink to="/tienda?cat=parejas" class="shop">Descubrir en pareja <span aria-hidden="true">→</span></NuxtLink>
      </div>
      <img src="/home/cristal/duo.webp" loading="lazy" alt="" width="623" height="623">
    </section>
    <div class="advice">
      <NuxtLink class="quiz-link" to="/quiz"><span aria-hidden="true">✧</span> ¿Qué va contigo? <strong>Haz el quiz →</strong></NuxtLink>
    </div>
    <section class="stories" aria-labelledby="stories-title">
      <div class="title-row">
        <div><h2 id="stories-title">Eroteca</h2><p>Curiosidad sin tabúes</p></div>
        <NuxtLink to="/blog">Ver artículos ↗</NuxtLink>
      </div>
      <div class="articles">
        <NuxtLink v-for="story in stories" :key="story.slug" :to="'/blog/' + story.slug">
          <img :src="'/home/cristal/' + story.image + '.webp'" alt="" loading="lazy" width="623" height="623">
          <h3>{{ story.title }}</h3>
          <p>{{ story.subtitle }}</p>
        </NuxtLink>
      </div>
    </section>
    <div class="floral-benefits" aria-label="Beneficios de compra">
      <NuxtLink to="/envios"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m3 6 9-4 9 4v12l-9 4-9-4zM3 6l9 4 9-4M12 10v12M7 4l10 4v5" /></svg>Envío discreto</NuxtLink>
      <NuxtLink to="/envios"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 5h12v13H2zM14 10h4l4 4v4h-8M4 9h6" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></svg>Envío gratis desde $1,000</NuxtLink>
      <NuxtLink to="/pagos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m12 2 9 4v7c0 5-9 9-9 9s-9-4-9-9V6zM7 12l3 3 7-7" /></svg>Pago seguro</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.boutique{--wine:#710b2a;color:var(--wine);background:#fffaf5;padding:0 max(4vw,calc((100% - 1260px)/2)) 16px}
.cover{position:relative;isolation:isolate;display:flex;align-items:center;min-height:clamp(335px,31vw,425px);background:linear-gradient(108deg,#f8e2ef 0%,#ffdfd4 37%,#f5bda9 80%);overflow:hidden;border-radius:24px}
.copy{padding:32px 0 32px 6%;width:49%;z-index:1}
.kicker{display:flex;align-items:center;gap:12px;font:600 11px/1.3 Arial,sans-serif;letter-spacing:.19em;text-transform:uppercase}
.kicker:before{content:'';width:30px;height:1px;background:currentColor}
.copy h1,.title-row h2{font:400 clamp(56px,5.8vw,82px)/.97 Georgia,serif;letter-spacing:-.05em;color:inherit;text-transform:none;margin:17px 0}
.boutique em{margin-left:.05em;font-family:Georgia,serif;font-style:italic;color:#ab2046}
.copy p{font:400 clamp(15px,1.32vw,19px)/1.45 Georgia,serif;margin:0 0 22px;color:inherit}
.shop{display:inline-flex;gap:24px;align-items:center;padding:0 24px;min-height:48px;color:white;background:var(--wine);border-radius:40px;font:600 15px Arial,sans-serif;text-decoration:none}
.shop span{font:23px Georgia,serif}
.shop:hover{background:#a52046}
.scene{position:absolute;inset:0 0 0 auto;height:100%;aspect-ratio:4/3;max-width:55%;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 7%)}
.scene img{display:block;width:100%;height:100%;object-fit:cover;object-position:center}
:global(html.discreet) .scene{filter:blur(14px)}
.scene{isolation:isolate}
.scene .stage{object-fit:fill}
.piece{position:absolute;display:block;aspect-ratio:1;mix-blend-mode:multiply}
.piece:focus-visible{outline:3px solid var(--wine)}
.scene .piece img{object-fit:contain}
.rose{width:45%;left:10%;bottom:43%;mix-blend-mode:normal;filter:drop-shadow(3px 6px 4px #75242a35)}
.aqua{width:48%;left:46%;bottom:35%;clip-path:polygon(46% 0,69% 0,65% 40%,52% 100%,32% 100%,34% 45%)}
.lilac{width:29%;left:34%;bottom:4%;rotate:26deg;clip-path:ellipse(27% 50% at center)}
.edit{margin:clamp(32px,3.5vw,52px) 0}
.title-row,.floral-benefits,.advice{display:flex;align-items:center;justify-content:space-between}
.title-row{margin-bottom:22px;gap:8px}
.title-row h2{font-size:clamp(32px,3.1vw,45px);margin:0;line-height:1.1}
.title-row a,.quiz-link,.floral-benefits a{color:inherit;text-decoration:none;font:500 15px/1.4 Arial,sans-serif}
.title-row a,.quiz-link strong{white-space:nowrap;border-bottom:1px solid currentColor;padding-bottom:3px}
.lineup{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(10px,1.6vw,22px)}
.lineup :deep(.bloom){box-shadow:none;background:#fff;border:0;border-radius:16px;overflow:hidden}
.lineup :deep(.pbadge),.lineup :deep(.petals){display:none}
.lineup :deep(.pthumb){border-radius:16px}
.lineup :deep(.pbody){padding:15px}
.advice{border-block:1px solid #ead4d1;gap:14px;justify-content:space-evenly;padding:26px 0}
.first-time{max-width:none;margin:0;padding:20px 0;border-bottom:1px solid #ead4d1}
.first-time + .edit{margin-top:clamp(22px,2vw,32px)}
.first-time :deep(.shortcut){background:none;padding:0;margin:0;gap:12px;font:17px Georgia,serif}
.first-time :deep(.shortcut strong){font-weight:400}
.first-time :deep(.go),.quiz-link strong{font:600 14px Arial,sans-serif}
.quiz-link{font:17px Georgia,serif}
.quiz-link strong{margin-left:8px}
.floral-benefits{justify-content:center;gap:5vw;padding:26px 0 10px}
.floral-benefits a{display:flex;align-items:center;gap:10px;font-size:14px}
.floral-benefits svg{width:23px;height:23px;flex:none}
@media(max-width:980px){
 .lineup{grid-template-columns:repeat(2,minmax(0,1fr))}
 .advice{flex-direction:column;gap:22px}
 .copy{padding-left:4%;width:47%}
 .scene{max-width:53%}
 .floral-benefits{gap:3vw}
}
@media(max-width:700px){
 .cover{display:grid;min-height:0;border-radius:18px;background:linear-gradient(140deg,#fbe5ef,#ffdbca)}
 .copy{width:100%;padding:25px 10px 0;text-align:center}
 .copy h1{font-size:clamp(44px,11.6vw,58px);margin:11px 0}
 .copy p{font-size:15px;margin:0 auto 15px;max-width:95%}
 .kicker{justify-content:center;font-size:9px}
 .kicker:before{display:none}
 .shop{min-height:44px;font-size:14px;gap:16px}
 .scene{position:relative;inset:auto;border-radius:0;height:auto;width:100%;max-width:none;aspect-ratio:4/3;margin-top:12px;mask-image:linear-gradient(transparent,#000 5%)}
 .scene img{object-fit:cover;object-position:50% 48%}
 .title-row{margin-bottom:14px}
 .title-row h2{font-size:clamp(24px,6.8vw,34px)}
 .title-row a{font-size:13px}
 .lineup :deep(.pbody){padding:12px 9px}
 .floral-benefits{align-items:flex-start;gap:4px}
 .floral-benefits a{flex:1;flex-direction:column;text-align:center;font-size:12px;gap:6px}
 .first-time :deep(.shortcut){font-size:16px;flex-direction:column;gap:8px;text-wrap:balance}
}

.duo{display:flex;align-items:center;justify-content:space-between;overflow:hidden;border-radius:22px;background:linear-gradient(112deg,#ffe6ec,#ffcfc4 55%,#ffb49d)}
.duo>div{padding:30px 0 30px 5%;z-index:1}
.duo h2,.stories h3{font:400 clamp(36px,5.45vw,75px)/1 Georgia,serif;letter-spacing:-.05em;color:inherit;text-transform:none;margin:19px 0 30px}
.duo img{width:46%;height:auto;display:block;mask-image:linear-gradient(90deg,transparent,#000 10%)}
.advice{border-top:0;padding:22px 0}
.quiz-link{font:600 21px Arial,sans-serif}
.quiz-link span{font:32px Georgia;vertical-align:middle}
.stories{padding:32px 0 40px;border-bottom:1px solid #ead4d1}
.stories h2{font-size:clamp(40px,5.4vw,74px)}
.articles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,2vw,26px)}
.articles a{color:inherit;text-decoration:none}
.articles img{display:block;width:100%;height:auto;aspect-ratio:1.16;object-fit:cover;border-radius:16px}
.articles h3{font-size:clamp(24px,2.7vw,37px);margin:14px 0 6px}
.articles a:hover h3{text-decoration:underline;text-underline-offset:5px}
.stories p{font:400 16px/1.4 Arial,sans-serif;margin:3px 0;color:inherit}
@media(max-width:700px){
 .duo{flex-direction:column;text-align:center}
 .duo>div{padding:24px 0 12px}
 .duo h2{font-size:clamp(32px,8.6vw,46px);margin:10px 0 18px}
 .duo img{width:100%;aspect-ratio:1.1;object-fit:cover;mask-image:linear-gradient(transparent,#000 9%)}
 .articles{grid-template-columns:1fr;gap:16px}
 .articles a{display:grid;grid-template-columns:32% 1fr;column-gap:14px}
 .articles img{grid-row:1/3;aspect-ratio:1}
 .articles h3{align-self:end;font-size:clamp(21px,5.5vw,28px);margin:0}
 .stories p{font-size:14px}
 .quiz-link{font-size:16px}
 .quiz-link span{font-size:22px}
 .quiz-link strong{font-size:13px;margin-left:3px}
}
</style>
