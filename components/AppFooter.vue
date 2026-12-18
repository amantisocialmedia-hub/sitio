<script setup lang="ts">
const route = useRoute()
</script>
<template>
  <footer class="footer">
    <div class="wrap">
      <div class="fg" :class="{ condensed: route.path === '/' }">
        <div v-if="route.path !== '/'">
          <h3>Juguetes Sexuales</h3>
          <ul>
            <li><NuxtLink to="/tienda?cat=vibradores">Vibradores</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=masturbadores">{{ route.path === '/' ? tituloPortada('Masturbadores') : 'Masturbadores' }}</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=dildos">{{ route.path === '/' ? tituloPortada('Dildos') : 'Dildos' }}</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=anal">Anales</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=bdsm">BDSM</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=parejas">Parejas</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=retardantes">Retardantes</NuxtLink></li>
            <li><NuxtLink to="/tienda?cat=lubricantes">Lubricantes</NuxtLink></li>
            <li><NuxtLink to="/kits">Kits 🎁</NuxtLink></li>
            <li><NuxtLink to="/tienda">Ver todo</NuxtLink></li>
          </ul>
        </div>
        <div>
          <h3>Información</h3>
          <ul>
            <li><NuxtLink to="/envios">Formas de Envío</NuxtLink></li>
            <li><NuxtLink to="/pagos">Formas de Pago</NuxtLink></li>
            <li><NuxtLink to="/garantias">Cambios y Garantías</NuxtLink></li>
            <li><NuxtLink to="/terminos">Términos y Condiciones</NuxtLink></li>
            <li><NuxtLink to="/privacidad">Avisos de Privacidad</NuxtLink></li>
          </ul>
        </div>
        <div>
          <h3>Atención a Clientes</h3>
          <ul>
            <li><NuxtLink to="/nosotros">Nosotros</NuxtLink></li>
            <li><NuxtLink to="/blog">Blog</NuxtLink></li>
            <li><NuxtLink to="/faq">Preguntas Frecuentes</NuxtLink></li>
            <li><NuxtLink to="/contacto">Contáctanos</NuxtLink></li>
            <li><NuxtLink to="/favoritos">Mis Favoritos</NuxtLink></li>
          </ul>
        </div>
        <div class="fbrand">
          <NuxtLink to="/" class="flogo" aria-label="AMANTI — Inicio">
            <span class="flogo-iso" aria-hidden="true"></span>
            <span class="flogo-word">AMANTI<span class="flogo-r" aria-hidden="true">®</span></span>
          </NuxtLink>
          <p>Sex shop en México con juguetes sexuales para mujeres, hombres y parejas. Vibradores, succionadores, juguetes para parejas y más. Envíos discretos a todo el país.</p>
          <SocialLinks class="footer-social" />
        </div>
      </div>
      <div class="fbottom">
        <span>© 2026 AMANTI · Hecho en México 🇲🇽 · +18</span>
        <div class="pays">
          <span class="pp">Visa</span><span class="pp">Mastercard</span><span class="pp">Amex</span>
          <span class="pp">PayPal</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.fbrand .footer-social{justify-content:flex-start;margin-top:12px}
.fbrand .footer-social :deep(a:hover),.fbrand .footer-social :deep(a:focus-visible){background:#ffddd8;color:#710b2a;outline-color:white}
@media(min-width:900px){.footer .fg.condensed{grid-template-columns:1fr 1fr 1.35fr}}
</style>
