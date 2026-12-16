<script setup lang="ts">
const { getBySlug, peso } = useProducts()
const estrella = getBySlug('whisper-micro-heated-purple-716770050205')

const bellami = getBySlug('bella-pussy-azul')

const collections = [
  { title: 'Novedades', to: '#novedades', image: 'collection-0.jpg', alt: 'Rosa Loving Joy sobre un fondo floral rosa' },
  { title: 'Más por descubrir', to: '#categorias', image: 'collection-1-v3.jpg', alt: 'Bolas Kegel moradas con detalles de lavanda' },
  { title: 'Toda la colección', to: '/tienda', image: 'collection-2-v3.jpg', alt: 'Unicornio en tonos pastel con control junto a una rosa' },
]
</script>

<template>
  <div class="floral-home">
    <section class="floral-hero" aria-labelledby="floral-title">
      <div class="floral-copy">
        <p class="floral-eyebrow">UN MOMENTO SOLO PARA TI</p>
        <h1 id="floral-title">El arte de<br>consentirte.</h1>
        <p class="floral-intro">Un poco de curiosidad. Mucho por descubrir.</p>
        <NuxtLink to="/tienda" class="floral-cta">Explorar la tienda <span aria-hidden="true">→</span></NuxtLink>
        <div v-if="(estrella?.featured && !estrella.agotado) || (bellami && !bellami.agotado)" class="star-pair">
          <NuxtLink v-if="estrella?.featured && !estrella.agotado" class="floral-star" :to="`/tienda/${estrella.slug}`">
            <span v-if="estrella.images?.[0]" class="star-photo" aria-hidden="true">
              <img class="floral-product-image" :src="estrella.images[0]" alt="" width="800" height="800">
            </span>
            <span class="star-info">
              <span class="star-label">Para ella</span>
              <strong>{{ estrella.name.split(' – ')[0] }}</strong>
              <span class="star-detail">Calor y 2 velocidades</span>
            </span>
            <span class="star-buy">
              <b>{{ peso(estrella.price) }} <small>MXN</small></b>
              <span>Ver <span aria-hidden="true">→</span></span>
            </span>
          </NuxtLink>
          <NuxtLink v-if="bellami && !bellami.agotado" class="floral-star" :to="`/tienda/${bellami.slug}`">
            <span v-if="bellami.images?.[0]" class="star-photo bellami" aria-hidden="true">
              <img class="floral-product-image" :src="bellami.images[0]" alt="" width="1154" height="1200">
            </span>
            <span class="star-info">
              <span class="star-label">Para él</span>
              <strong>{{ bellami.name }}</strong>
              <span class="star-detail">Masturbador suave</span>
            </span>
            <span class="star-buy">
              <b>{{ peso(bellami.price) }} <small>MXN</small></b>
              <span>Ver <span aria-hidden="true">→</span></span>
            </span>
          </NuxtLink>
        </div>
      </div>
      <div class="floral-scene">
        <img class="floral-product-image" src="/home/floral/hero-floral.jpg" alt="Rosa Loving Joy, Pulso Turquesa y OVO S2 entre flores y listones color vino" width="708" height="542" fetchpriority="high">
      </div>
    </section>
    <div class="floral-benefits" aria-label="Beneficios de compra">
      <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m3 6 9-4 9 4v12l-9 4-9-4zM3 6l9 4 9-4M12 10v12M7 4l10 4v5" /></svg>Envío discreto</span>
      <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M2 5h12v13H2zM14 10h4l4 4v4h-8M4 9h6" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></svg>Envío gratis desde $1,000</span>
      <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m12 2 9 4v7c0 5-9 9-9 9s-9-4-9-9V6zM7 12l3 3 7-7" /></svg>Pago seguro</span>
    </div>
    <section class="floral-collections" aria-labelledby="floral-collections-title">
      <h2 id="floral-collections-title">Encuentra tu próximo favorito</h2>
      <div class="floral-cards">
        <NuxtLink v-for="card in collections" :key="card.title" :to="card.to" class="floral-card">
          <img class="floral-product-image" :src="`/home/floral/${card.image}`" :alt="card.alt" width="718" height="691" loading="lazy">
          <span class="floral-card-title">{{ card.title }}<span aria-hidden="true">→</span></span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.floral-home{--wine:#710b2a;background:#fff8f0;color:var(--wine)}
.floral-hero{display:grid;grid-template-columns:1fr 1fr;max-width:1600px;margin:auto;background:#f7d0c3;overflow:hidden}
.floral-copy{align-self:center;padding:clamp(24px,3vw,48px) clamp(24px,4vw,68px);position:relative;z-index:1}
.floral-eyebrow{font-size:clamp(10px,1vw,15px);letter-spacing:.24em;margin:0 0 1.1vw}
.floral-copy h1{font-family:Georgia,'Times New Roman',serif;font-size:clamp(44px,5.65vw,90px);font-weight:400;letter-spacing:-.045em;line-height:1.03;margin:0;text-transform:none;color:var(--wine)}
.floral-intro{font-size:clamp(15px,1.6vw,23px);font-style:italic;line-height:1.5;margin:1.2vw 0 1.6vw;max-width:30em}
.floral-cta{display:inline-flex;align-items:center;gap:26px;background:var(--wine);color:#fff8f0;padding:13px 26px;border-radius:50px;font-size:clamp(16px,1.5vw,22px);text-decoration:none}
.floral-cta:hover{background:#511026}
.floral-scene{position:relative;min-width:0;align-self:stretch;min-height:min(38vw,612px)}
.floral-scene>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;display:block}

.floral-benefits{display:flex;justify-content:center;gap:0;max-width:1400px;margin:auto;padding:24px 18px}
.floral-benefits>span{display:flex;align-items:center;justify-content:center;gap:16px;padding:0 34px;font-size:clamp(14px,1.5vw,20px)}
.floral-benefits>span+span{border-left:1px solid #dfb9aa}
.floral-benefits svg{width:32px;height:32px;flex:none}
.floral-collections{max-width:1500px;padding:16px 28px 40px;margin:auto}
.floral-collections h2{font:400 clamp(27px,3vw,43px)/1.2 Georgia,serif;text-align:center;margin:0 0 28px;color:var(--wine);text-transform:none}
.floral-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.floral-card{position:relative;display:block;overflow:hidden;color:var(--wine);text-decoration:none;background:#f5dcd4}
.floral-card img{display:block;width:100%;height:auto;transition:transform .3s ease}
.floral-card-title{position:absolute;top:22px;left:22px;right:22px;display:flex;justify-content:space-between;gap:8px;font:400 clamp(16px,1.8vw,27px)/1.3 Georgia,serif}
.floral-card:hover img{transform:scale(1.025)}
.floral-card:focus-visible,.floral-cta:focus-visible{outline:3px solid #710b2a;outline-offset:5px}
:global(html.discreet) .floral-product-image{filter:blur(12px)}
@media(max-width:900px){.floral-benefits>span{padding:0 18px;gap:8px}.floral-copy{padding:34px 24px}.floral-card-title{top:16px;left:14px;right:14px}}
@media(max-width:740px){
 .floral-hero{grid-template-columns:1fr}.floral-copy{padding:32px 24px 30px;text-align:center}.floral-copy h1{font-size:clamp(48px,12vw,72px)}
 .floral-eyebrow{font-size:10px;margin-bottom:16px}.floral-intro{margin:18px auto 22px;font-size:16px}.floral-cta{padding:14px 24px}
 .floral-scene{aspect-ratio:708/542}.floral-scene>img{object-fit:contain}
 .floral-benefits{padding:18px 12px;gap:12px;flex-wrap:wrap}.floral-benefits>span{font-size:12px;padding:0;gap:5px}.floral-benefits>span+span{border:0}.floral-benefits svg{width:23px;height:23px}
 .floral-collections{padding:20px 16px 28px}.floral-collections h2{font-size:29px;margin-bottom:22px}.floral-cards{grid-template-columns:1fr;gap:16px}
 .floral-card{max-width:460px;width:100%;margin:auto}.floral-card-title{font-size:25px;top:22px;left:22px;right:22px}
}
@media(prefers-reduced-motion:reduce){.floral-card img{transition:none}.floral-card:hover img{transform:none}}
.star-pair{display:flex;max-width:620px;margin-top:clamp(20px,2vw,34px);padding-top:clamp(16px,1.45vw,24px);border-top:1px solid #710b2a40}
.floral-star{flex:1;min-width:0;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6px 12px;color:var(--wine);text-decoration:none;text-align:left}
.floral-star+.floral-star{border-left:1px solid #710b2a40;padding-left:clamp(12px,1.5vw,24px)}
.star-photo{grid-row:1/3;position:relative;width:clamp(62px,5.5vw,88px);aspect-ratio:1;border-radius:50%;background:#fff6ef;overflow:hidden;transform:rotate(12deg)}
.star-photo img{position:absolute;max-width:none;width:160%;height:160%;left:-77.2%;top:-49.2%;clip-path:inset(36% 6% 12% 65%);mix-blend-mode:multiply}
.star-photo.bellami{transform:rotate(-7deg);background:#fff6ef}
/* Solo el empaque azul en la miniatura de portada. */
.star-photo.bellami img{width:163.5%;height:170%;left:4%;top:-24%;mix-blend-mode:normal;clip-path:polygon(15% 21%,25% 20%,31% 20%,40.4% 21%,41% 46%,40.3% 67%,18.2% 67%)}
.star-info{display:grid;gap:3px}
.star-label{font:600 11px/1.35 system-ui;letter-spacing:.14em;text-transform:uppercase}
.star-info strong{font:400 clamp(18px,1.49vw,25px)/1.1 Georgia,serif}
.star-detail{font:14px/1.35 Georgia,serif}
.star-buy{display:flex;align-items:baseline;gap:10px;white-space:nowrap;font:14px/1.4 Georgia,serif}
.star-buy b{font:600 clamp(17px,1.25vw,21px)/1.3 Georgia,serif}
.star-buy small{font:600 10px system-ui}
.star-buy>span{border-bottom:1px solid currentColor}
.floral-star:hover .star-buy>span{color:#a11545;border-bottom-color:transparent}
.floral-star:focus-visible{outline:3px solid var(--wine);outline-offset:4px}
@media(max-width:1100px){
 .floral-star{display:flex;flex-direction:column;gap:8px;text-align:center}
 .floral-star+.floral-star{padding:0}
 .star-buy{margin-top:auto}
 .star-photo{width:58px}
 .star-info strong{font-size:19px}
}
@media(min-width:741px) and (max-width:1100px){
 .floral-copy{padding:24px 20px}
 .floral-intro{margin:12px 0 16px}
 .floral-cta{font-size:15px;padding:10px 20px}
 .star-photo{width:48px}
}
@media(max-width:740px){
 .star-pair{margin:22px auto 0;max-width:460px}
 .floral-copy{padding:26px 14px 22px}
 .floral-scene{width:100%}
}
@media(max-width:370px){
 .star-info strong{font-size:16px}
 .star-detail{font-size:13px}
 .star-buy{gap:6px}
}
</style>