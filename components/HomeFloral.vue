<script setup lang="ts">
import { availableBundles } from '~/utils/amantiBundles'
const { getBySlug } = useProducts()
const highlights = [
  { slug: 'classic-probe-716770002433', title: 'Línea', accent: 'Esencial', caption: 'Un clásico con varias velocidades.', art: 'classic' },
  { slug: 'teardrop-716770064714', title: 'Gota', accent: 'Violeta', caption: 'Una gota, varios ritmos. Tú eliges.', art: 'teardrop' },
].flatMap(card => {
  const item = getBySlug(card.slug)
  return item && !item.agotado && item.price > 0 && item.images?.[0]
    ? [{ ...card, price: item.price, brand: item.brand, image: item.images[0] }] : []
})
const showBundles = availableBundles(getBySlug).length > 0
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
        <span class="kicker">Bienestar íntimo · Amanti</span>
        <h1 id="cover-title">Se vale<br>tener <em>ganas.</em></h1>
        <p>Un roce, una pausa y ganas de más.</p>
        <a class="shop" href="/tienda">Explorar la tienda <span aria-hidden="true">→</span></a>
      </div>
      <div class="scene">
        <img class="stage" src="/home/cristal/escena.webp" alt="" width="1536" height="1024" fetchpriority="high">
        <NuxtLink class="piece rose" to="/tienda/rosa-loving-joy"><NuxtImg src="/products/rosa-loving-joy_2.png" width="520" format="webp" alt="Rosa Loving Joy" /></NuxtLink>
        <NuxtLink class="piece aqua" to="/tienda/ultra-power-bullet-8"><NuxtImg src="/products/ultra-power-bullet-8_1.png" width="600" format="webp" alt="Pulso Turquesa" /></NuxtLink>
        <NuxtLink class="piece lilac" to="/tienda/ovo-s2"><NuxtImg src="/products/ovo-s2_1.png" width="360" format="webp" alt="OVO S2" /></NuxtLink>
      </div>
    </section>
    <StarterGuide compact class="first-time" />
    <div v-if="highlights.length" class="highlights">
      <NuxtLink v-for="card in highlights" :key="card.slug" class="drop" :class="card.art" :to="'/tienda/' + card.slug">
        <svg class="drop-art" viewBox="0 0 510 510" aria-hidden="true">
          <defs>
            <clipPath :id="card.art + '-outline'">
              <path v-if="card.art === 'classic'" d="M221 528 L294 278 Q306 229 342 193 Q376 164 379 195 Q377 235 356 306 L291 547 Q287 560 248 548 Q217 537 221 528Z"/>
              <path v-else d="M339 146 C369 132 390 163 377 206 C367 246 332 273 317 320 L290 400 C281 432 301 444 293 476 L273 532 Q269 544 239 534 Q210 524 213 513 L229 455 C239 422 254 422 265 395 L290 312 C305 265 292 230 308 188 Q320 155 339 146Z"/>
            </clipPath>
          </defs>
          <g :transform="card.art === 'classic' ? 'translate(255 255) rotate(-5) translate(-300 -365)' : 'translate(255 255) rotate(12) translate(-296 -342)'">
            <image :href="card.image" width="600" height="600" :clip-path="'url(#' + card.art + '-outline)'" />
          </g>
        </svg>
        <div class="drop-copy">
          <span>Destacado · {{ card.brand }}</span>
          <h2>{{ card.title }} <em>{{ card.accent }}</em></h2>
          <p>{{ card.caption }}</p>
        </div>
        <div class="drop-action">
          <strong>${{ card.price.toLocaleString('es-MX') }} <small>MXN</small></strong>
          <span>Ver producto <b aria-hidden="true">→</b></span>
        </div>
      </NuxtLink>
    </div>
    <section v-if="selection.length" id="regalos" class="edit" aria-labelledby="edit-title">
      <div class="title-row">
        <h2 id="edit-title">Selección <em>Amanti</em></h2>
        <NuxtLink to="/tienda">Ver todo →</NuxtLink>
      </div>
      <div class="lineup">
        <ProductCard v-for="item in selection" :key="item.slug" :product="item" />
      </div>
    </section>
    <AmantiBundles v-if="showBundles" />
    <section class="duo" aria-labelledby="duo-title">
      <div>
        <span class="kicker">En pareja</span>
        <h2 id="duo-title">¿Y si esta noche<br><em>juegan los dos?</em></h2>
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
      <NuxtLink to="/envios"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 5h12v13H2zM14 10h4l4 4v4h-8M4 9h6" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></svg>Envíos a todo México</NuxtLink>
      <NuxtLink to="/pagos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m12 2 9 4v7c0 5-9 9-9 9s-9-4-9-9V6zM7 12l3 3 7-7" /></svg>Pago seguro</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.highlights{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,410px),1fr));gap:16px;margin-top:22px}
.drop.classic{background:radial-gradient(ellipse at 12% 88%,#f6acaa,transparent 52%),linear-gradient(118deg,#ffe7c9,#ffe1ea 65%,#fff0e4)}
.drop{border-radius:22px;color:var(--wine);text-decoration:none;background:radial-gradient(ellipse 24% 90% at 22% 95%,#84daca88,transparent),linear-gradient(112deg,#c6eee6,#e1f6e7 44%,#fff0cf);overflow:hidden}
.drop-art{filter:drop-shadow(5px 12px 9px #45296847);transition:transform .3s}

.drop-copy span,.drop-action small{font:600 11px/1.3 Arial,sans-serif;text-transform:uppercase;letter-spacing:.15em}
.drop-copy h2{font:normal clamp(30px,3vw,42px)/1.1 Georgia,serif;letter-spacing:-.04em;margin:7px 0}
.drop-copy p{font:17px/1.35 Georgia,serif;margin:0}

.drop-action strong{font:600 22px Georgia,serif}
.drop-action span{display:flex;align-items:center;gap:16px;border-radius:30px;background:var(--wine);color:white;padding:10px 18px;font:600 13px Arial,sans-serif}
.drop-action b{font:20px/1 Georgia,serif}

.drop{display:grid;grid-template-columns:36% 1fr;grid-template-rows:1fr auto;align-items:center;gap:14px 0;padding:24px 14px 24px 0;position:relative}
 .drop-art{position:absolute;left:0;top:0;width:36%;height:100%;pointer-events:none}
 .drop-copy,.drop-action{grid-column:2}
 .drop-copy h2{font-size:clamp(25px,6.8vw,36px)}
 .drop-copy span,.drop-action small{font-size:10px}
 .drop-copy p{font-size:15px;text-wrap:balance}
 .drop-action{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
@media(max-width:480px){.drop-action{flex-direction:column;align-items:flex-start;gap:8px}}
.boutique{--wine:#710b2a;color:var(--wine);background:#fffaf5;padding:0 max(4vw,calc((100% - 1260px)/2)) 16px}
.cover{position:relative;isolation:isolate;display:flex;align-items:center;min-height:clamp(290px,31vw,410px);background:linear-gradient(112deg,#f9dce1,#ffdbcc 45%,#f3ab97);overflow:hidden;border-radius:24px}
.copy{padding:20px 0 20px 4.4%;width:42%;box-sizing:border-box;z-index:1}
.kicker{display:flex;align-items:center;gap:12px;font:600 clamp(9px,.8vw,11px)/1.3 Arial,sans-serif;letter-spacing:.15em;text-transform:uppercase}
.kicker:before{content:'✦';font-size:1.25em}
.copy h1,.title-row h2{font:400 clamp(34px,4.45vw,59px)/1.035 Georgia,serif;letter-spacing:-.05em;color:inherit;text-transform:none;margin:17px 0}
.boutique em{margin-left:.05em;font-family:Georgia,serif;font-style:italic;color:#ab2046}
.copy p{text-wrap:balance;font:400 clamp(14px,1.3vw,18px)/1.45 Georgia,serif;margin:0 0 22px;color:inherit}
.shop{display:inline-flex;gap:24px;align-items:center;padding:0 24px;min-height:48px;color:white;background:var(--wine);border-radius:40px;font:600 15px Arial,sans-serif;text-decoration:none}
.shop span{font:23px Georgia,serif}
.shop:hover{background:#a52046}
.edit{scroll-margin-top:105px}
.scene{position:absolute;inset:0 0 0 auto;height:100%;width:59%;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 14%)}
.scene img{display:block;width:100%;height:100%;object-fit:cover;object-position:center}
:global(html.discreet) .scene{filter:blur(14px)}
.scene{isolation:isolate}
.scene .stage{object-fit:cover}
.piece{position:absolute;z-index:1;display:block;aspect-ratio:1;filter:drop-shadow(-5px 6px 5px #56072233);pointer-events:none}
.piece:focus-visible{filter:drop-shadow(0 0 3px #710b2a)}
.scene .piece img{object-fit:contain;pointer-events:auto}
.rose{width:37.82%;left:23.56%;bottom:19.8%}
.rose img{clip-path:inset(18% 22% 5% 15%)}
.aqua{width:48%;left:38%;bottom:15%;rotate:-6deg}
.aqua img{clip-path:polygon(58.2% 12.47%,58.53% 12.6%,59.13% 13.47%,61.53% 20.07%,62.53% 23.2%,62.93% 24.73%,62.8% 25.93%,60.33% 34.67%,45.53% 83.13%,44.93% 84.53%,44.2% 85.73%,43.27% 86.67%,42.33% 87.33%,41.4% 87.67%,40.33% 87.53%,39.4% 87.07%,38.67% 86.33%,38.07% 85.33%,37.73% 84%,37.67% 82.33%,37.93% 80.27%,46.27% 33.33%,48.2% 23.33%,48.73% 21.73%,49.93% 20.13%,56.6% 13.6%)}
.lilac{width:21.95%;left:38.74%;bottom:9.65%;rotate:56deg}
.lilac img{clip-path:polygon(45.45% 3.27%,48.73% 3.45%,51.27% 4.18%,54% 5.45%,56.91% 7.45%,59.64% 10.18%,62.55% 13.45%,65.09% 17.09%,67.45% 21.09%,69.45% 25.27%,71.27% 29.64%,72.73% 34.73%,73.64% 39.27%,74.36% 44.36%,74.55% 49.09%,74.36% 54.18%,73.82% 59.09%,72.91% 63.82%,71.64% 68.36%,70% 72.55%,68.18% 76.73%,65.82% 80.73%,63.09% 84.55%,60.36% 87.82%,57.64% 90.36%,54.73% 92.73%,51.82% 94.73%,48.55% 96.18%,46% 96.73%,43.45% 96.55%,40.91% 95.27%,38.36% 92.91%,34.36% 88.73%,31.64% 84.91%,29.27% 80.55%,27.64% 76.36%,26.36% 71.64%,25.64% 66.91%,25.45% 60.55%,25.82% 54.73%,26.73% 48.73%,28% 42.55%,29.64% 36.18%,31.82% 29.09%,34.55% 20.91%,36.55% 13.45%,38.36% 9.27%,40.18% 6.55%,42.73% 4.36%)}
.scene::after{content:'';position:absolute;inset:0;pointer-events:none;background:
 radial-gradient(ellipse 11% 1.7% at 41% 75%,#6d122da6,transparent),
 radial-gradient(ellipse 4% 1.2% at 59.6% 74.5%,#6a212a70,transparent),
 radial-gradient(ellipse 8% 1.9% at 46% 83.5%,#69234591,transparent)}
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
 .copy{padding:16px 0 16px 3%}
 .copy h1{margin:11px 0}
 .copy p{margin-bottom:12px}
 .floral-benefits{gap:3vw}
}
@media(max-width:800px){
 .cover{display:grid;min-height:0;border-radius:18px;background:linear-gradient(140deg,#fbe5ef,#ffdbca)}
 .copy{width:100%;padding:25px 10px 0;text-align:center}
 .copy h1{font-size:clamp(32px,10.9vw,58px);margin:11px 0}
 .copy p{font-size:15px;margin:0 auto 15px;max-width:95%}
 .kicker{justify-content:center;font-size:9px}
 .kicker:before{display:none}
 .shop{min-height:44px;font-size:14px;gap:16px}
 .scene{position:relative;inset:auto;border-radius:0;height:auto;width:100%;max-width:none;aspect-ratio:3/2;margin-top:10px;mask-image:linear-gradient(transparent,#000 10%)}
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
.duo h2,.stories h3{font:400 clamp(32px,4.4vw,58px)/1 Georgia,serif;letter-spacing:-.05em;color:inherit;text-transform:none;margin:19px 0 30px}
.duo img{width:43%;height:auto;max-height:390px;object-fit:cover;display:block;mask-image:linear-gradient(90deg,transparent,#000 10%)}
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
 .duo img{width:100%;aspect-ratio:1.45;object-fit:cover;mask-image:linear-gradient(transparent,#000 9%)}
 .articles{grid-template-columns:1fr;gap:16px}
 .articles a{display:grid;grid-template-columns:32% 1fr;column-gap:14px}
 .articles img{grid-row:1/3;aspect-ratio:1}
 .articles h3{align-self:end;font-size:clamp(21px,5.5vw,28px);margin:0}
 .stories p{font-size:14px}
 .quiz-link{font-size:16px}
 .quiz-link span{font-size:22px}
 .quiz-link strong{font-size:13px;margin-left:3px}
}
.shop span,.drop-action b{color:#ff9264}.kicker:before{color:#ed552f}
@media(max-width:640px){.copy h1{font-size:clamp(32px,9.3vw,43px)}.scene{aspect-ratio:1.72}.copy{padding-top:18px}.highlights{margin-top:14px}.drop{padding-block:18px}}
</style>
