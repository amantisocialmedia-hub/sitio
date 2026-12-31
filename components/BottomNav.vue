<script setup lang="ts">
const cart = useCartStore()
const config = useRuntimeConfig()
const link = (ref_ = '') =>
  `https://wa.me/${config.public.whatsappPhone}?text=${encodeURIComponent('¡Hola AMANTI! Tengo una duda 💜' + ref_)}`
// Igual que en WhatsAppButton: el sufijo del clic de Ads se agrega ya en cliente.
const waUrl = ref(link())
onMounted(() => { waUrl.value = link(waRef()) })

const cartBump = ref(false)
let ct: ReturnType<typeof setTimeout>
watch(() => cart.totalItems, () => { cartBump.value = true; clearTimeout(ct); ct = setTimeout(() => (cartBump.value = false), 320) })
</script>

<template>
  <nav v-if="$route.path!=='/carrito'" class="bottomnav">
    <NuxtLink to="/"><span class="bi"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 10 12 3 21 10V21H15V14H9V21H3Z"/></svg></span>Inicio</NuxtLink>
    <NuxtLink to="/tienda"><span class="bi"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z"/></svg></span>Tienda</NuxtLink>
    <!-- El contador viene de localStorage: fuera del SSR para no desalinear la hidratación. -->
    <NuxtLink to="/carrito"><span class="bi"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 8H20L21 21H3ZM8 10V7a4 4 0 0 1 8 0v3"/></svg><ClientOnly><span v-if="cart.totalItems" class="bc" :class="{ bump: cartBump }">{{ cart.totalItems }}</span></ClientOnly></span>Carrito</NuxtLink>
    <a :href="waUrl" target="_blank" rel="noopener"><span class="bi"><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 17A9.5 9.5 0 1 1 8 21L3 22Z M8 12h8"/></svg></span>WhatsApp</a>
  </nav>
</template>
