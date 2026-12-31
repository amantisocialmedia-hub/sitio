<script setup lang="ts">
import { SHIPPING_COST } from '~/utils/shipping'
useHead({ title: 'Formas de envío — AMANTI' })
</script>
<template>
  <PageHeader title="Formas de Envío" subtitle="Discreto, rápido y a todo México." current="Envíos" />
  <div class="prose">
    <p class="lead">Todos los envíos son 100% discretos: caja genérica color kraft, sin logotipos ni etiquetas evidentes y descripción neutra en la guía. Tu privacidad es nuestra prioridad.</p>

    <h2>Zonas de envío</h2>
    <p>Realizamos envíos a toda la República Mexicana.</p>

    <h2>Tiempos de entrega</h2>
    <ul>
      <li><b>Ciudad de México y Área Metropolitana:</b> 2 a 3 días hábiles.</li>
      <li><b>Interior de la República:</b> 3 a 5 días hábiles.</li>
      <li><b>Zonas remotas:</b> 5 a 7 días hábiles.</li>
    </ul>
    <p>*Los tiempos son estimados y pueden variar según la paquetería.</p>

    <h2>Costos de envío</h2>
    <ul>
      <li>La tarifa estándar es de <b>${{ SHIPPING_COST }} MXN</b> a todo México. <NuxtLink to="/carrito">Consulta el importe final en tu carrito</NuxtLink> antes de pagar.</li>
    </ul>



    <h2>Rastreo</h2>
    <p><NuxtLink to="/seguimiento">Consulta tu pedido</NuxtLink> con el folio y tu correo de compra. Cuando salga, verás aquí la guía que registre nuestro equipo. Conserva tu correo de confirmación. Si necesitas ayuda, contáctanos por WhatsApp.</p>

    <div class="note"><p>¿Algún problema con tu envío? <NuxtLink to="/contacto">Escríbenos por WhatsApp</NuxtLink> con tu número de pedido y te ayudamos.</p></div>
  </div>
</template>
