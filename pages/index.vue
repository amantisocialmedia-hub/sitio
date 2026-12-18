<script setup lang="ts">
import kitsData from '~/data/kits.json'
const { products, categories, bestsellers, onSale, peso } = useProducts()
const kits = kitsData.kits.slice(0, 2)
// Personalización: recomendaciones del quiz + vistos recientemente (cliente).
const personal = usePersonalization()
// Selección visual exclusiva de la portada. La tienda conserva el catálogo completo.
const modelosPortada = new Set([
  'rosa-loving-joy', 'ovo-s2', 'ultra-power-bullet-8', 'tamina-majestic',
  'venus-butterfly', 'invincible-pink', 'invincible-black', 'lipstick-recharge-nude',
  'lipstick-wireless-purple', 'donut-rings-set-de-3', 'duo-vibrating-super-ring',
  'lubricantes-sunny', 'lociones-masaje-sunny', 'sterling-silver-bullet',
  'power-play-dual-silver-bullets', 'vibrating-super-ring', 'sun-ring',
])
function paraPortada(p: (typeof products)[number]) {
  return !p.agotado && (modelosPortada.has(p.slug) ||
    /^(ovo-[rsw]\d-|whisper-micro-|wet-|1-fl-oz-wet-|slick-prosecco-|wand-massager-purple-|sh-6x-forbiddenapple-)/.test(p.slug))
}
const recommendations = computed(() => personal.recommendations.value.filter(paraPortada))
const recentProducts = computed(() => personal.recentProducts.value.filter(paraPortada))
const seleccion = products.filter(paraPortada)
const novedades = seleccion.slice(-8).reverse()
const masVendido = bestsellers().filter(paraPortada)
const destacados = ['rosa-loving-joy', 'whisper-micro-heated-purple-716770050205', 'ultra-power-bullet-8', 'ovo-s2']
const orden = (slug: string) => destacados.includes(slug) ? destacados.indexOf(slug) : destacados.length
const populares = [...seleccion].sort((a, b) => orden(a.slug) - orden(b.slug) || b.rating - a.rating).slice(0, 4)
const special = onSale().find(paraPortada)
// Mosaico "Explora por categoría": las categorías del catálogo MÁS las puertas de entrada
// transversales. "Oral" no es una categoría de `product.category` —sus productos viven en
// lubricantes y en parejas— pero el cliente la quiere visible aquí (César, 14-sep-2026), así
// que se pinta como una tesela igual y enlaza a la subcategoría (/tienda?sub=oral).
const circleCats = [
  ...categories.map(c => ({ slug: c.slug, name: tituloPortada(c.name), emoji: c.emoji, to: `/tienda?cat=${c.slug}` })),
  { slug: 'oral', name: 'Oral', emoji: '👄', to: '/tienda?sub=oral' },
]

// Colecciones "por sensación" (puntos de entrada emocionales, no taxonomía).
const moods = [
  { label: 'Primera vez', sub: 'sin nervios', emoji: '🌱', to: '/quiz', grad: 'linear-gradient(150deg,#FF8A5C,#E8503A)' },
  { label: 'Noche de dos', sub: 'para parejas', emoji: '💞', to: '/tienda?cat=parejas', grad: 'linear-gradient(150deg,#8E5BD6,#5E1B33)' },
  { label: 'Modo silencio', sub: 'discreto y mini', emoji: '🤫', to: '/tienda?q=bala', grad: 'linear-gradient(150deg,#0FA38B,#0F94C2)' },
  { label: 'Los que ya saben', sub: 'sin límites', emoji: '🖤', to: '/tienda?cat=bdsm', grad: 'linear-gradient(150deg,#3A2228,#5E1B33)' },
]

// "¿Por qué AMANTI?" como teselas de color (en vez de muro de texto)
const whyItems = [
  { e: '🛍️', t: 'Variedad', s: 'Para todos los gustos', grad: 'linear-gradient(150deg,#FF8A5C,#E8503A)' },
  { e: '📦', t: 'Discreto', s: 'Caja sin logo', grad: 'linear-gradient(150deg,#8E5BD6,#5E1B33)' },
  { e: '💬', t: 'Sin juicios', s: 'Te guiamos por WhatsApp', grad: 'linear-gradient(150deg,#0FA38B,#0F94C2)' },
  { e: '📚', t: 'Educativo', s: 'Guías y tips para disfrutar', grad: 'linear-gradient(150deg,#C9924B,#8E2B4A)' },
  { e: '🇲🇽', t: 'Mexicana', s: 'Hecha por los tuyos', grad: 'linear-gradient(150deg,#E8503A,#5E1B33)' },
]

// El banner de temporada se decide UNA sola vez, en el servidor, y el navegador hidrata con
// ese valor (por eso useState y no una llamada directa). Si cada lado consultara su propio
// reloj, un visitante con la computadora en otra zona horaria podría recibir un HTML con el
// banner y quitarlo al hidratar, o al revés.


// SEO de la home: og/twitter + reafirma título/descripción. El canonical lo pone app.vue.
const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'OnlineStore',
      '@id': siteUrl + '/#amanti', name: 'AMANTI', url: siteUrl + '/',
      areaServed: { '@type': 'Country', name: 'México' },
      sameAs: ['https://www.facebook.com/amanti.mx/', 'https://www.instagram.com/amanti.wellness/', 'https://www.tiktok.com/@amanti.wellness'],
    }).replace(/</g, '\\u003c'),
  }],
})
useSeoMeta({
  title: 'AMANTI — Sex Shop en línea | Juguetes sexuales discretos en México',
  description:
    'Sex shop en línea en México con entrega 100% discreta. Vibradores, juguetes para parejas, lubricantes y más.',
  ogTitle: 'AMANTI — Sex Shop en línea en México',
  ogDescription:
    'Entrega 100% discreta en todo México. Vibradores, juguetes para parejas, lubricantes y wellness.',
  ogType: 'website',
  ogUrl: `${siteUrl}/`,
  ogImage: `${siteUrl}/og-cover.png`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <HomeFloral />

  <div class="wrap">
    <!-- Promo de cupones. Bajada mientras César prepara el relanzamiento; se
         vuelve a prender desde utils/campana.ts. Nunca coincide con la venta:
         MOSTRAR_CUPONES ya es false mientras la campaña esté encendida. -->
    <div v-if="MOSTRAR_CUPONES" class="salehero">
      <div class="flame">CUPÓN</div>
      <div class="mid">
        <div class="gd">DESCUENTOS CON CUPÓN</div>
        <div class="pct">HASTA 15% OFF</div>
        <div class="emo">🌙 💞 🌿 🚀 💧</div>
        <div class="valid">Con tu cupón AMANTI15 al pagar · solo en línea</div>
      </div>
    </div>

    <PromoBanners v-if="MOSTRAR_CUPONES" />
  </div>

  <!-- categorías (mosaico) — subido arriba para que las secciones se vean al ENTRAR, no hasta
       el fondo (reporte de Raúl, jul-2026). -->
  <section id="categorias" class="section" style="padding-top:34px;scroll-margin-top:110px">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Explora por categoría</h2><NuxtLink to="/tienda" class="link-all">Ver todo</NuxtLink></div>
      <div class="mosaic">
        <NuxtLink v-for="(c, i) in circleCats" :key="c.slug" :to="c.to" class="tile" :class="`t${(i % 5) + 1}`" v-reveal :data-reveal-index="i % 8">
          <CategoryIcon :slug="c.slug" :emoji="c.emoji" />
          <span class="lbl">{{ c.name }}</span>
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- mosaic -->
  <section class="section" style="padding-top:40px">
    <div class="wrap">
      <div class="bloom-heading" v-reveal>
        <span>✦　Selección Amanti　✦</span>
        <h2>Encuentra tu <em>favorito</em></h2>
      </div>
      <div class="grid bloom-grid">
        <ProductCard v-for="(p, i) in populares" :key="p.slug" :product="p" v-reveal :data-reveal-index="i" />
      </div>
      <div class="bloom-all"><NuxtLink to="/tienda" class="link-all">Ver todos →</NuxtLink></div>
    </div>
  </section>

  <!-- para ti (personalizado por el quiz) -->
  <ClientOnly>
    <section v-if="recommendations.length" class="section" style="padding-top:0">
      <div class="wrap">
        <div class="sec-head" v-reveal><h2>Elegidos para ti ✨</h2><NuxtLink to="/quiz" class="link-all">Rehacer el quiz</NuxtLink></div>
        <div class="rail bloom-rail">
          <ProductCard v-for="(p, i) in recommendations" :key="p.slug" :product="p" v-reveal :data-reveal-index="i % 8" />
        </div>
      </div>
    </section>
  </ClientOnly>

  <!-- quiz CTA (gancho temprano) -->
  <section class="section" style="padding-top:0">
    <div class="wrap">
      <NuxtLink to="/quiz" class="quizband" v-reveal>
        <div class="qb-text">
          <span class="qb-eyebrow">¿No sabes por dónde empezar?</span>
          <h2>Encuentra tu match en 4 preguntas</h2>
          <p>Sin pena, sin tabúes — a tu manera.</p>
          <span class="qb-btn">Quiero empezar ✨</span>
        </div>
        <span class="qb-emo">🔮</span>
      </NuxtLink>
    </div>
  </section>

  <!-- feature -->
  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="feature" v-reveal>
        <div>
          <h2>Juguetes de calidad y diseño</h2>
          <NuxtLink to="/tienda" class="btn" style="margin-top:16px;background:#fff;color:var(--purple)">Comprar →</NuxtLink>
        </div>
        <span class="fe">✨</span>
      </div>
    </div>
  </section>

  <!-- compra por sensación -->
  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Compra por lo que buscas</h2></div>
      <div class="moodrow">
        <NuxtLink v-for="(m, i) in moods" :key="m.label" :to="m.to" class="moodcard" :style="{ background: m.grad }" v-reveal :data-reveal-index="i">
          <span class="mc-emo">{{ m.emoji }}</span>
          <span class="mc-label">{{ m.label }}</span>
          <span class="mc-sub">{{ m.sub }}</span>
        </NuxtLink>
      </div>
    </div>
  </section>

  <!-- kits -->
  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Kits listos para disfrutar</h2><NuxtLink to="/kits" class="link-all">Ver todos los kits</NuxtLink></div>
      <div class="kitgrid">
        <KitCard v-for="(k, i) in kits" :key="k.slug" :kit="k" v-reveal :data-reveal-index="i" />
      </div>
    </div>
  </section>

  <!-- novedades -->
  <section id="novedades" class="section" style="padding-top:0;scroll-margin-top:110px">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Novedades</h2><NuxtLink to="/tienda" class="link-all">Ver todos</NuxtLink></div>
      <div class="rail bloom-rail">
        <ProductCard v-for="(p, i) in novedades" :key="p.slug" :product="p" :is-new="true" v-reveal :data-reveal-index="i" />
      </div>
    </div>
  </section>

  <!-- app banner -->
  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="appb" v-reveal>
        <div>
          <h2>Juguetes con App</h2>
          <p style="opacity:.72;margin-top:6px">Contrólalos desde tu celular, estén donde estén.</p>
          <NuxtLink to="/tienda?q=con app" class="btn magenta" style="margin-top:16px">Ver juguetes con app →</NuxtLink>
        </div>
        <span class="ae">📱</span>
      </div>
    </div>
  </section>

  <!-- lo más vendido -->
  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Lo más vendido</h2><NuxtLink to="/tienda" class="link-all">Ver todos</NuxtLink></div>
      <div class="rail bloom-rail">
        <ProductCard v-for="(p, i) in masVendido" :key="p.slug" :product="p" v-reveal :data-reveal-index="i" />
      </div>
    </div>
  </section>

  <!-- special -->
  <section class="section special" v-if="special && !CAMPANA.activa">
    <div class="wrap">
      <div class="box" v-reveal>
        <span class="ws">amanti</span>
        <h2>Especial de la semana</h2>
        <span class="se">{{ special.emoji }}</span>
        <p style="opacity:.78;font-weight:600">
          {{ special.name }} —
          <span style="text-decoration:line-through;opacity:.6">{{ peso(special.compareAt) }}</span>
          <span style="color:var(--red);font-weight:800"> {{ peso(special.price) }}</span>
        </p>
        <div style="margin-top:16px"><NuxtLink :to="`/tienda/${special.slug}`" class="btn">Aprovechar →</NuxtLink></div>
      </div>
    </div>
  </section>

  <!-- vistos recientemente -->
  <ClientOnly>
    <section v-if="recentProducts.length" class="section" style="padding-top:0">
      <div class="wrap">
        <div class="sec-head" v-reveal><h2>Vistos recientemente</h2></div>
        <div class="rail bloom-rail">
          <ProductCard v-for="(p, i) in recentProducts" :key="p.slug" :product="p" v-reveal :data-reveal-index="i % 8" />
        </div>
      </div>
    </section>
  </ClientOnly>

  <!-- faq -->
  <section class="section">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Preguntas frecuentes</h2></div>
      <div class="faq">
        <details open><summary>¿Hacen entregas discretas en todo México?</summary><p>Sí. Tu pedido llega en empaque neutro, sin marcas ni nada que revele el contenido.</p></details>
        <details><summary>¿Es seguro comprar aquí?</summary><p>Totalmente. Pago seguro con PayPal, y también puedes ordenar por WhatsApp con cero juicios.</p></details>
        <details><summary>¿Tienen opciones para principiantes?</summary><p>¡Claro! Revisa el Kit Ritual Completo o escríbenos por WhatsApp y te orientamos sin pena.</p></details>
        <details><summary>¿Puedo regalar un juguete sin que se note qué es?</summary><p>Sí, el empaque es 100% discreto — perfecto para regalar(te).</p></details>
      </div>
    </div>
  </section>


  <!-- reviews -->
  <section class="section reviews">
    <div class="wrap">
      <div class="rev-badge" v-reveal><b>235</b> reseñas verificadas ★★★★★</div>
      <div class="sec-head" style="margin-bottom:24px" v-reveal><h2>Nuestros clientes opinan</h2></div>
      <div class="rev-grid">
        <div class="rev" v-reveal :data-reveal-index="0"><div class="stars">★★★★★</div><p>"La primera vez que compré fue con AMANTI. Calidad excelente y muchas opciones de pago. Llegó súper discreto."</p><span class="who">Sara L.<span class="verif">Verificado</span></span></div>
        <div class="rev" v-reveal :data-reveal-index="1"><div class="stars">★★★★★</div><p>"Pregunté todo por WhatsApp sin pena y me orientaron increíble. 10/10."</p><span class="who">Pau &amp; Dani<span class="verif">Verificado</span></span></div>
        <div class="rev" v-reveal :data-reveal-index="2"><div class="stars">★★★★☆</div><p>"El kit me encantó para empezar. Compré a meses sin intereses, facilísimo."</p><span class="who">Mariana<span class="verif">Verificado</span></span></div>
      </div>
    </div>
  </section>

  <!-- why (teselas de color) -->
  <section class="section why">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>¿Por qué AMANTI?</h2></div>
      <div class="whyrow">
        <div v-for="(w, i) in whyItems" :key="w.t" class="moodcard" :style="{ background: w.grad }" v-reveal :data-reveal-index="i">
          <span class="mc-emo">{{ w.e }}</span>
          <span class="mc-label">{{ w.t }}</span>
          <span class="mc-sub">{{ w.s }}</span>
        </div>
      </div>
      <div class="manifesto" v-reveal>
        <h3>Sin tabúes. Solo placer. 💜</h3>
        <p>Explóralo con libertad — a tu manera. Bienvenidx.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bloom-heading{text-align:center;margin:0 0 30px}
.bloom-heading span{font:600 11px Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#ac4756}
.bloom-heading h2{color:#70112f;font:400 clamp(30px,5vw,58px)/1.1 Georgia,serif;letter-spacing:-.045em;margin:9px 0;text-transform:none}
.bloom-heading em{color:#b92e4d}
.bloom-all{text-align:center;margin-top:20px}
</style>
