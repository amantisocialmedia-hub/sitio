<template>
  <div class="atelier" :class="{'in-checkout':$route.path==='/carrito'}">
    <SiteHeader />
    <main>
      <slot />
    </main>
    <AppFooter />
    <BottomNav />
    <WhatsAppButton />
    <CartDrawer />
    <CookieConsent />
    <AgeGate />
  </div>
</template>

<style src="~/assets/css/atelier.css"></style>