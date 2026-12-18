<script setup lang="ts">
import { categoryPath, populatedCategories } from '~/utils/seoPaths'
const { categories, products } = useProducts()
const validCats = new Set(populatedCategories(categories, products))
const route = useRoute()
const config = useRuntimeConfig()
const canonicalPath = computed(() => {
  const { cat } = route.query
  if (route.path === '/tienda' && typeof cat === 'string' && validCats.has(cat)) {
    return categoryPath(cat)
  }
  return route.path
})
const ogImage = `${config.public.siteUrl}/og-cover.png`
useHead(() => ({
  link: [{ rel: 'canonical', href: config.public.siteUrl + canonicalPath.value }],
  // Imagen OG/Twitter por defecto (URL absoluta desde siteUrl). Home y PDP la sobreescriben vía useSeoMeta.
  meta: [
    { name: 'google-site-verification', content: 'N4-GokedH_2J3hekYC9_GErKzZ1GcysjoiXRDzToY3g' },
    { property: 'og:image', content: ogImage },
    { name: 'twitter:image', content: ogImage },
  ],
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <WelcomeModal />
  <InstallPrompt />
  <ChatWidget />
</template>
