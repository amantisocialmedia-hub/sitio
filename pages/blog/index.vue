<script setup lang="ts">
import data from '~/data/articles.json'
const articles = data.articles
const { bestsellers } = useProducts()
const masVendido = bestsellers().filter(p => !p.agotado)

// Hub: filtro por categoría + artículo destacado + carril de productos.
const cats = ['Todo', ...Array.from(new Set(articles.map(a => a.category)))]
const activeCat = ref('Todo')
const featured = computed(() => articles[0])
const list = computed(() =>
  activeCat.value === 'Todo'
    ? articles.slice(1)
    : articles.filter(a => a.category === activeCat.value),
)
const site = useRuntimeConfig().public.siteUrl
const title = 'Eroteca · Guías de juguetes y bienestar íntimo — AMANTI'
const description = 'Desde elegir tu primer juguete hasta explorar en pareja. Encuentra guías de lubricantes, cuidado de accesorios y comunicación en la Eroteca de Amanti.'
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', ogUrl: site + '/blog' })
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Blog', name: 'Eroteca',
      url: site + '/blog', inLanguage: 'es-MX', description,
      blogPost: articles.map(a => ({
        '@type': 'BlogPosting', headline: a.title, url: site + '/blog/' + a.slug,
      })),
    }).replace(/</g, '\\u003c'),
  }],
})
</script>

<template>
  <PageHeader title="Eroteca" subtitle="Guías, salud sexual y placer sin tabúes. Aprende y disfruta mejor." current="Blog" />
  <div class="wrap" style="padding:28px 22px 10px">
    <!-- chips de categoría -->
    <div class="chiprow">
      <button v-for="c in cats" :key="c" class="chip" :class="{ on: activeCat === c }" @click="activeCat = c">{{ c }}</button>
    </div>

    <!-- artículo destacado (solo en "Todo") -->
    <NuxtLink v-if="activeCat === 'Todo'" :to="`/blog/${featured.slug}`" class="blogfeat" v-reveal>
      <div class="bf-emo" :style="{ background: `linear-gradient(135deg, ${featured.c1}, ${featured.c2})` }">
        <span class="bf-tag-cover">★ Destacado</span>
        <span><img class="journal-art" src="/home/cristal/gota.webp" alt=""></span>
      </div>
      <div class="bf-body">
        <span class="bf-tag">{{ featured.category }}</span>
        <h2>{{ featured.title }}</h2>
        <p>{{ featured.excerpt }}</p>
        <span class="bf-cta">Leer más →</span>
        <div class="blogmeta"> {{ featured.readTime }} de lectura</div>
      </div>
    </NuxtLink>

    <!-- grid -->
    <div v-if="list.length" class="bloggrid">
      <NuxtLink v-for="(a, i) in list" :key="a.slug" :to="`/blog/${a.slug}`" class="blogcard" v-reveal :data-reveal-index="i % 3">
        <div class="cover" :style="{ background: `linear-gradient(135deg, ${a.c1}, ${a.c2})` }">
          <span class="cv-tag">{{ a.category }}</span>
          <span class="cv-emo"><img class="journal-art" src="/home/cristal/gota.webp" alt=""></span>
        </div>
        <div class="bc-body">
          <h3>{{ a.title }}</h3>
          <p>{{ a.excerpt }}</p>
          <div class="blogmeta"> {{ a.readTime }} de lectura</div>
        </div>
      </NuxtLink>
    </div>
    <p v-else class="rev-empty">Aún no hay artículos en esta categoría. ¡Pronto!</p>
  </div>

  <!-- del contenido a la compra -->
  <section class="section" style="padding-top:6px">
    <div class="wrap">
      <div class="sec-head" v-reveal><h2>Del placer a la práctica</h2><NuxtLink to="/tienda" class="link-all">Ver la tienda</NuxtLink></div>
      <div class="rail">
        <ProductCard v-for="(p, i) in masVendido" :key="p.slug" :product="p" v-reveal :data-reveal-index="i" />
      </div>
    </div>
  </section>
</template>
