<script setup lang="ts">
useHead({ title: 'Preguntas frecuentes — AMANTI' })
</script>
<template>
  <PageHeader title="Preguntas frecuentes" subtitle="De la primera elección a la entrega." current="Ayuda" />
  <div class="prose help">
    <div class="faq">
      <h2>Antes de elegir</h2>
      <details open><summary>¿Por dónde empiezo?</summary><p>Piensa en lo que te da curiosidad. ¿Algo suave, intenso o para compartir? <NuxtLink to="/quiz">Encuentra opciones en cuatro preguntas</NuxtLink></p></details>
      <details><summary>¿Tienen tienda física?</summary><p>Vendemos en línea y enviamos a todo México. <NuxtLink to="/tienda">Explorar la tienda</NuxtLink></p></details>
      <details><summary>¿Cómo sé qué material o batería usa?</summary><p>Cada modelo es distinto. Revisa su ficha antes de comprar. <NuxtLink to="/contacto">Pregúntanos por el producto</NuxtLink></p></details>
      <details><summary>¿Cómo lo cuido y qué lubricante elijo?</summary><p>Consulta las indicaciones de limpieza y compatibilidad del fabricante. Si tienes dudas, envíanos el nombre del modelo para orientarte.</p></details>
      <h2>Pago y entrega</h2>
      <details><summary>¿Cómo puedo pagar?</summary><p>Elige tarjeta de crédito o débito, transferencia SPEI o atención por WhatsApp. Amanti no almacena los datos de tu tarjeta. <NuxtLink to="/pagos">Ver opciones de pago</NuxtLink></p></details>
      <details><summary>Ya hice mi transferencia, ¿qué sigue?</summary><p>Pulsa «Ya hice mi transferencia» en el carrito. Tu pedido quedará pendiente hasta que verifiquemos el depósito. Conserva tu comprobante y evita repetir el pago. <NuxtLink to="/contacto">Pedir ayuda</NuxtLink></p></details>
      <details><summary>¿Qué se ve en el paquete?</summary><p>Enviamos en caja neutra, sin logotipos ni detalles que revelen su contenido. También puedes añadir un mensaje de regalo en el carrito.</p></details>
      <details><summary>¿Cuánto tarda en llegar?</summary><p>Calcula de 2 a 3 días hábiles en CDMX y zona metropolitana, de 3 a 5 en el interior y de 5 a 7 en zonas remotas. <NuxtLink to="/envios">Consultar envíos</NuxtLink></p></details>
      <h2>Después de comprar</h2>
      <details><summary>¿Qué hago si mi pedido llega dañado o incompleto?</summary><p>Escríbenos con tu número de pedido. <NuxtLink to="/garantias">Ver plazos y pasos para reportarlo</NuxtLink></p></details>
      <details><summary>¿Cómo se usan mis datos?</summary><p>Puedes consultar cómo tratamos tus datos. <NuxtLink to="/privacidad">Leer el aviso de privacidad</NuxtLink></p></details>
    </div>
    <NuxtLink to="/contacto" class="btn magenta">Hablar con Amanti</NuxtLink>
  </div>
</template>
<style scoped>
.help{max-width:790px;margin-inline:auto;padding:0 18px 72px}
.help h2{font-size:clamp(23px,3vw,32px);margin:28px 0 14px}
.help .faq details{background:#fff9f2;border:1px solid #f2ded2;border-radius:16px;margin-bottom:10px;padding:0 18px}
.help details[open]{background:linear-gradient(105deg,#fff0e6,#fff7ee);border-color:#ecbea8}
.help summary{cursor:pointer;padding:16px 0;font:600 15px/1.45 system-ui,sans-serif}
.help p{margin:0 0 18px;font:15px/1.6 system-ui,sans-serif}
.help p a{display:block;width:fit-content;max-width:100%;padding:10px 0;margin:2px 0;font-weight:600;color:#851737;text-decoration:underline;text-underline-offset:3px}
.help .btn{margin-top:18px;border-radius:32px}
</style>
