<script setup lang="ts">
const config = useRuntimeConfig()
const link = (ref_ = '') =>
  `https://wa.me/${config.public.whatsappPhone}?text=${encodeURIComponent('¡Hola, Amanti! Me interesa uno de sus productos. ¿Me pueden orientar?' + ref_)}`
// La referencia del clic de Ads solo existe en cliente; se agrega tras montar para no
// provocar un desajuste de hidratación en el href.
const waUrl = ref(link())
onMounted(() => { waUrl.value = link(waRef()) })
</script>

<template>
  <a class="wa-float" :href="waUrl" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp" title="Escríbenos por WhatsApp">
    <svg width="36" height="36" viewBox="0 0 24 24" fill="white" aria-hidden="true">
      <path fill-rule="evenodd" d="M12.04 1a10.88 10.88 0 0 0-9.46 16.25L1 23l5.9-1.55A10.89 10.89 0 1 0 12.04 1Zm0 1.87a9.02 9.02 0 1 1-4.56 16.8l-.34-.2-3.5.92.93-3.41-.22-.36a9.02 9.02 0 0 1 7.69-13.75Z"/>
      <path d="M8.7 6.9c-.2-.48-.42-.49-.65-.5h-.57c-.3 0-.59.13-.8.38-.28.3-1.05 1.03-1.05 2.51s1.08 2.9 1.23 3.1c.15.2 2.12 3.24 5.13 4.54 2.5 1.08 3.01.88 3.55.83.55-.05 1.76-.72 2.01-1.42.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35l-2.07-1c-.28-.1-.48-.15-.68.15l-.95 1.18c-.18.2-.35.23-.65.08a8.23 8.23 0 0 1-2.44-1.51 9.07 9.07 0 0 1-1.69-2.1c-.17-.3-.02-.46.13-.61.28-.31.52-.62.75-1 .1-.2.05-.38-.03-.53Z"/>
    </svg>
  </a>
</template>
