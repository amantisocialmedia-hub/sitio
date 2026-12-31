<script setup lang="ts">
import data from '~/data/articles.json'
import editorial from '~/data/editorialSeo.json'
import { categoryPath } from '~/utils/seoPaths'
const site = useRuntimeConfig().public.siteUrl
const route = useRoute()
const { relatedForArticle, categories, products } = useProducts()
const article = computed(() => data.articles.find(a => a.slug === route.params.slug))
const entries: Record<string, { title: string; description: string; more: string[]; products: string[] }> = editorial.articles
const entry = computed(() => article.value && entries[article.value.slug])
const more = computed(() => {
  const others = data.articles.filter(a => a.slug !== route.params.slug)
  const picks = entry.value?.more || []
  const ranked = picks.flatMap(slug => others.filter(a => a.slug === slug))
  return [...ranked, ...others.filter(a => !picks.includes(a.slug))].slice(0, 3)
})
const collection = computed(() => categories.find(c => c.slug === article.value?.relatedCategory))
const relatedProds = computed(() => {
  const a = article.value
  if (!a) return []
  const picks = entry.value?.products || a.relatedProducts || []
  const selected = picks.flatMap(slug => products.filter(p => p.slug === slug && !p.agotado))
  return picks.length ? selected : relatedForArticle(a).filter(p => !p.agotado)
})
const pageTitle = computed(() => (entry.value?.title || article.value?.title || 'Eroteca') + ' — AMANTI')
const summary = computed(() => entry.value?.description || article.value?.excerpt)
const url = computed(() => article.value ? site + '/blog/' + article.value.slug : undefined)
useSeoMeta({
  title: () => pageTitle.value, description: () => summary.value,
  ogTitle: () => pageTitle.value, ogDescription: () => summary.value,
  ogType: 'article', ogUrl: () => url.value,
  robots: () => article.value ? undefined : 'noindex',
})
useHead(() => ({
  script: article.value ? [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org', '@type': 'BlogPosting',
      headline: article.value.title, description: summary.value, inLanguage: 'es-MX',
      articleSection: article.value.category, mainEntityOfPage: url.value,
      isPartOf: { '@type': 'Blog', name: 'Eroteca', url: site + '/blog' },
      publisher: { '@type': 'Organization', name: 'AMANTI', url: site },
    }).replace(/</g, '\\u003c'),
  }] : [],
}))
</script>

<template>
  <template v-if="article">
    <!-- hero editorial del artículo -->
    <section class="bloghero" :style="{ background: `linear-gradient(135deg, ${article.c1}, ${article.c2})` }">
      <span class="bh-emo" aria-hidden="true"><img class="journal-art" src="/home/cristal/gota.webp" alt=""></span>
      <div class="bloghero-in">
        <NuxtLink to="/blog" class="bh-eyebrow">Eroteca · {{ article.category }}</NuxtLink>
        <h1>{{ article.title }}</h1>
        <div class="bh-meta"> {{ article.readTime }} de lectura</div>
      </div>
    </section>

    <div v-if="article.slug === 'guia-para-principiantes'" class="wrap" style="max-width:850px">
      <StarterGuide />
    </div>
    <article class="prose blogprose">
      <template v-for="(b, i) in article.body" :key="i">
        <h2 v-if="b.h2">{{ b.h2 }}</h2>
        <ul v-else-if="b.ul"><li v-for="(li, j) in b.ul" :key="j">{{ li }}</li></ul>
        <p v-else :class="{ lead: i === 0 }">{{ b.p }}</p>
      </template>
      <p v-if="collection"><NuxtLink :to="categoryPath(collection.slug)">Explorar la colección de {{ collection.name }} →</NuxtLink></p>
      <div class="note"><p>¿Tienes dudas? Escríbenos por WhatsApp y te orientamos sin juicios . ¿Buscas tu match? <NuxtLink to="/quiz">Haz el quiz →</NuxtLink></p></div>
      <p><NuxtLink to="/blog">← Volver a la Eroteca</NuxtLink></p>
    </article>

    <!-- Productos relacionados al tema (se oculta solo si no hay productos) -->
    <RelatedProducts :products="relatedProds" />

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="sec-head"><h2>Sigue leyendo</h2></div>
        <div class="bloggrid">
          <NuxtLink v-for="(a, i) in more" :key="a.slug" :to="`/blog/${a.slug}`" class="blogcard" v-reveal :data-reveal-index="i">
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
      </div>
    </section>
  </template>

  <div v-else class="wrap">
    <div class="emptybox" style="margin:60px 0">
      
      <h3>Artículo no encontrado</h3>
      <p style="opacity:.7;margin:8px 0 16px">Puede que ya no esté disponible.</p>
      <NuxtLink to="/blog" class="btn">Volver al blog</NuxtLink>
    </div>
  </div>
</template>
