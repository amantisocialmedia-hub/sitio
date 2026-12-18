<script setup lang="ts">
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
</template>
