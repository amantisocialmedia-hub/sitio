<script setup lang="ts">
import { FREE_SHIPPING_THRESHOLD } from '~/utils/shipping'
const route = useRoute()
const cart = useCartStore()
const { bestsellers } = useProducts()
// Conserva centavos del cupón: el total visible debe coincidir con la pasarela.
const peso = (n: number) => '$ ' + n.toLocaleString('es-MX', { maximumFractionDigits: 2 })
const masVendido = bestsellers()
const analytics = useAnalytics()
// Con sesion el correo sale de la cuenta; sin ella, del formulario de envio.
const usuario = useSupabaseUser()

// Umbral de envío gratis (regla compartida con el servidor): barra de progreso motivacional.
const freeLeft = computed(() => cart.freeShippingRemaining)
const freePct = computed(() => Math.min(100, Math.floor((cart.totalWithDiscount / FREE_SHIPPING_THRESHOLD) * 100)))

const loading = ref(false)
const stripeLoading = ref(false)
const errorMsg = ref('')

// Muestra el botón "Pagar con tarjeta" (Stripe) solo si NUXT_PUBLIC_STRIPE_ENABLED está activo.
const stripeEnabled = computed(() => !!useRuntimeConfig().public.stripeEnabled)


// --- Cupón de descuento ---
const couponInput = ref('')
const couponBusy = ref(false)
const couponMsg = ref('')   // mensaje de error (el éxito lo muestra el bloque del cupón aplicado)
const couponErr = ref(false)

async function applyCoupon() {
  const code = couponInput.value.trim()
  if (!code) { couponErr.value = true; couponMsg.value = 'Ingresa un código.'; return }
  couponBusy.value = true; couponErr.value = false; couponMsg.value = ''
  try {
    const res = await $fetch<{ valid: boolean; type?: 'percent' | 'fixed'; value?: number; discount: number; message: string }>(
      '/api/coupon-validate',
      { method: 'POST', body: { code, subtotal: cart.totalPrice } },
    )
    if (res.valid && res.type) {
      cart.applyCoupon({ code: code.toUpperCase(), type: res.type, value: res.value || 0, discount: res.discount })
      couponInput.value = ''
      couponMsg.value = ''
    } else {
      couponErr.value = true
      couponMsg.value = res.message || 'Cupón inválido.'
    }
  } catch (e: any) {
    couponErr.value = true
    couponMsg.value = e?.data?.message || 'No se pudo validar el cupón. Intenta más tarde.'
  } finally {
    couponBusy.value = false
  }
}

function removeCoupon() {
  cart.removeCoupon()
  couponMsg.value = ''
  couponErr.value = false
}

// Pulse del total cuando cambia.
const totalPulse = ref(false)
let tp: ReturnType<typeof setTimeout>
watch(() => cart.totalPrice, () => { totalPulse.value = true; clearTimeout(tp); tp = setTimeout(() => (totalPulse.value = false), 420) })

const status = computed(() => route.query.status as string | undefined)

// El carrito vive en localStorage, así que en SSR siempre parece vacío. Si
// pintamos el estado "vacío" en el servidor y el cliente hidrata con productos,
// Vue parcha mal y termina metiendo la tabla DENTRO del bloque de carrito vacío
// (por eso el nombre del producto salía enorme: heredaba el font-size del emoji).
// Con esta bandera el servidor no compromete ninguno de los dos estados.
const ready = ref(false)

onMounted(() => {
  ready.value = true
  // Tras un pago aprobado: registra la compra (analítica) y vacía el carrito persistido.
  if (status.value === 'success') {
    // El valor reportado debe ser lo realmente cobrado (con cupón aplicado), no el
    // subtotal: si no, GA4/Meta/Ads sobrestiman los ingresos y el ROAS.
    if (cart.items.length) analytics.purchase((route.query.order as string) || '', cart.totalWithDiscount, cart.items)
    cart.clearCart()
  }
  // Sincroniza precios con el catálogo vigente (== lo que cobra el server).
  else cart.refreshPrices()
})

// Mismo cálculo que el pedido del servidor y WhatsApp.
const totalAPagar = computed(() => cart.totalToPay)
const envioTexto = computed(() => cart.shippingCost > 0 ? peso(cart.shippingCost) : 'Gratis')

/**
 * Direccion de envio.
 *
 * Antes del 27-ago-2026 el sitio NO la pedia: solo usaba la del perfil si el
 * cliente tenia cuenta. Las compras de invitado se cobraban sin direccion y no
 * habia a donde mandar el paquete. Se detecto con los tres pedidos pagados de
 * ese dia, los tres sin direccion.
 *
 * Se guarda en localStorage para que quien vuelva no tenga que teclearla otra
 * vez -- es la friccion que mas carritos abandona en movil.
 */
const envio = ref({
  email: '', recipient: '', phone: '', line1: '', colonia: '',
  line2: '', city: '', state: '', postal_code: '',
})

/** Laxa a proposito: algo@algo.algo. Rechazar un correo bueno cuesta una venta. */
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

onMounted(() => {
  try {
    const g = localStorage.getItem('amanti_envio')
    if (g) Object.assign(envio.value, JSON.parse(g))
  } catch { /* modo privado */ }
  // Con sesion, el correo de la cuenta. El servidor lo usa de todos modos, pero
  // verlo ya escrito evita que lo teclee de nuevo.
  if (!envio.value.email && usuario.value?.email) envio.value.email = usuario.value.email
})

function guardarEnvio() {
  try {
    localStorage.setItem('amanti_envio', JSON.stringify(envio.value))
    // 'amanti_email' es donde busca el plugin de carrito abandonado. La escribia
    // el modal de bienvenida, que se sustituyo por el formulario de GoHighLevel;
    // desde entonces la llave quedo huerfana y ningun invitado entraba a la
    // secuencia de recuperacion de Cesar. Este es el unico lugar del sitio donde
    // hoy se le pide el correo a quien no tiene cuenta.
    const c = envio.value.email.trim().toLowerCase()
    if (CORREO.test(c)) localStorage.setItem('amanti_email', c)
  } catch { /* modo privado */ }
}

/** Lo minimo para que la paqueteria pueda entregar. */
const envioCompleto = computed(() =>
  // El correo es tan obligatorio como la calle: sin el no hay a quien avisarle
  // que su compra salio.
  // Ver server/utils/comprador.ts.
  (CORREO.test(envio.value.email.trim()) || !!usuario.value?.email) &&
  !!envio.value.recipient.trim() && !!envio.value.phone.trim() && !!envio.value.line1.trim() &&
  !!envio.value.city.trim() && !!envio.value.state.trim() && /^\d{5}$/.test(envio.value.postal_code.trim()),
)

const faltaEnvio = computed(() => {
  const f: string[] = []
  if (!CORREO.test(envio.value.email.trim()) && !usuario.value?.email) f.push('tu correo')
  if (!envio.value.recipient.trim()) f.push('nombre de quien recibe')
  if (!envio.value.phone.trim()) f.push('teléfono')
  if (!envio.value.line1.trim()) f.push('calle y número')
  if (!envio.value.city.trim()) f.push('ciudad')
  if (!envio.value.state.trim()) f.push('estado')
  if (!/^\d{5}$/.test(envio.value.postal_code.trim())) f.push('código postal de 5 dígitos')
  return f
})

function checkAvailability() {
  if (!cart.hasUnavailableItems) return true
  errorMsg.value = 'Hay productos agotados. Retíralos del carrito para continuar.'
  return false
}

async function checkout() {
  if (!checkAvailability()) return
  // Frenar ANTES de cobrar. Cobrar y no poder enviar es peor que no vender.
  if (!envioCompleto.value) {
    errorMsg.value = `Falta ${faltaEnvio.value.join(', ')} para poder enviarte el pedido.`
    document.getElementById('envio-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  guardarEnvio()
  analytics.beginCheckout(cart.totalWithDiscount, cart.items)
  errorMsg.value = ''
  loading.value = true
  try {
    const body = {
      items: cart.items.map(i => ({ slug: i.slug, name: i.name, price: i.price, quantity: i.quantity })),
      gift: cart.gift,
      coupon: cart.coupon?.code,
      envio: envio.value,
    }
    // El servidor crea el pedido y la orden de PayPal; el cliente aprueba en
    // PayPal y regresa a /api/paypal-return, que cobra y lo trae a /carrito.
    const res = await $fetch<{ url: string }>('/api/paypal-checkout', { method: 'POST', body })
    if (res?.url) window.location.href = res.url
    else errorMsg.value = 'No se recibió el enlace de pago.'
  } catch (e: any) {
    errorMsg.value = e?.data?.message || 'No se pudo iniciar el pago. Intenta de nuevo o usa WhatsApp.'
  } finally {
    loading.value = false
  }
}
async function checkoutStripe() {
  if (!checkAvailability()) return
  // Mismo freno que el pago con PayPal: cobrar y no poder enviar es peor
  // que no vender. Este camino esta apagado hoy (NUXT_PUBLIC_STRIPE_ENABLED),
  // pero el dia que lo enciendan tiene que pedir lo mismo que el otro.
  if (!envioCompleto.value) {
    errorMsg.value = `Falta ${faltaEnvio.value.join(', ')} para poder enviarte el pedido.`
    document.getElementById('envio-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  guardarEnvio()
  analytics.beginCheckout(cart.totalWithDiscount, cart.items)
  errorMsg.value = ''
  stripeLoading.value = true
  try {
    const res = await $fetch<{ url: string }>('/api/stripe-checkout', {
      method: 'POST',
      body: {
        items: cart.items.map(i => ({ slug: i.slug, name: i.name, price: i.price, quantity: i.quantity })),
        gift: cart.gift,
        coupon: cart.coupon?.code,
        envio: envio.value,
      },
    })
    if (res?.url) window.location.href = res.url
    else errorMsg.value = 'No se recibió el enlace de pago.'
  } catch (e: any) {
    errorMsg.value = e?.data?.message || 'No se pudo iniciar el pago con tarjeta.'
  } finally {
    stripeLoading.value = false
  }
}
const spei = ref<{ bank: string; holder: string; clabe: string; concept: string; total: number } | null>(null)
const speiBusy = ref(false)
const copyStatus = ref('')
const transferBox = ref<HTMLElement | null>(null)
const paymentKey = computed(() => JSON.stringify([cart.items, cart.gift, cart.coupon?.code, totalAPagar.value, envio.value]))
watch(paymentKey, () => { spei.value = null; copyStatus.value = '' })
async function copySpei(value: string, field: string) {
  try {
    await navigator.clipboard.writeText(value)
    copyStatus.value = field + ' en el portapapeles.'
  } catch { copyStatus.value = 'Selecciona el dato y cópialo manualmente.' }
}
async function openSpei() {
  if (speiBusy.value || loading.value || !checkAvailability()) return
  if (!envioCompleto.value) {
    errorMsg.value = 'Completa ' + faltaEnvio.value.join(', ') + ' para generar tus datos de pago.'
    document.getElementById('envio-form')?.scrollIntoView({ block: 'center' })
    return
  }
  guardarEnvio()
  errorMsg.value = ''
  const key = paymentKey.value
  speiBusy.value = true
  try {
    if (!spei.value) {
      const result = await $fetch('/api/spei', { method: 'POST', body: {
        items: cart.items.map(({slug, quantity}) => ({slug, quantity})),
        gift: cart.gift, coupon: cart.coupon?.code, envio: envio.value,
      } })
      if (key !== paymentKey.value) return
      if (Math.round(result.total * 100) !== Math.round(totalAPagar.value * 100) || !(result.total > 0)) {
        errorMsg.value = 'El total cambió. Actualiza el carrito antes de transferir.'
        return
      }
      spei.value = result
      analytics.beginCheckout(cart.totalWithDiscount, cart.items)
    }
    await nextTick()
    transferBox.value?.focus({ preventScroll: true })
    transferBox.value?.scrollIntoView({ block: 'center' })
  } catch (e: any) {
    errorMsg.value = e?.data?.message || 'No se pudieron generar los datos SPEI. Intenta de nuevo o usa WhatsApp.'
  } finally { speiBusy.value = false }
}
function choosePayment() {
  payBtnEl.value?.focus({ preventScroll: true })
  payBtnEl.value?.scrollIntoView({ block: 'center' })
}

async function orderWhatsApp() {
  if (!checkAvailability()) return
  if (envioCompleto.value) guardarEnvio()
  const url = cart.whatsappOrderUrl()
  // Abrimos la ventana dentro del gesto del clic para que no la bloquee el navegador.
  const win = window.open('about:blank', '_blank')
  try {
    // Registra el pedido ANTES de abrir WhatsApp ($fetch manda la cookie de sesión si la hay).
    await $fetch('/api/order-whatsapp', {
      method: 'POST',
      // La direccion va solo si esta completa: por WhatsApp no se exige (ahi la
      // pide quien atiende), pero si el cliente ya la lleno se la ahorramos.
      body: {
        items: cart.items.map(i => ({ slug: i.slug, name: i.name, price: i.price, quantity: i.quantity })),
        gift: cart.gift,
        coupon: cart.coupon?.code,
        ...(envioCompleto.value ? { envio: envio.value } : {}),
      },
    })
  } catch (e: any) {
    // Un rechazo del catálogo nunca debe convertirse en un pedido por chat.
    if ([400, 409].includes(Number(e?.statusCode || e?.status || e?.response?.status))) {
      win?.close()
      errorMsg.value = e?.data?.message || 'Revisa los productos del carrito antes de continuar.'
      return
    }
    // Degrada con gracia: si la escritura falla, el usuario igual manda su pedido.
    console.error('No se pudo registrar el pedido (se abre WhatsApp de todos modos):', e)
  }
  if (win && !win.closed) win.location.href = url
  else window.location.href = url
}

// Barra de pago fija (móvil). Raúl reportó que al dar "Ir a pagar" en el drawer
// aterrizas arriba de /carrito y hay que bajar hasta el final para encontrar el
// botón. Con la barra, el pago está siempre a la mano venga de donde venga.
const payBtnEl = ref<HTMLElement | null>(null)
const showPayBar = ref(false)
let pio: IntersectionObserver | null = null

function observarPago() {
  pio?.disconnect()
  if (!import.meta.client || !payBtnEl.value) { showPayBar.value = false; return }
  pio = new IntersectionObserver(([e]) => { showPayBar.value = !e.isIntersecting }, { threshold: 0 })
  pio.observe(payBtnEl.value)
}
// El botón solo existe con carrito lleno: re-observamos cuando aparece o desaparece.
watch(payBtnEl, observarPago, { flush: 'post' })
watch(showPayBar, (v) => { if (import.meta.client) document.body.classList.toggle('sticky-on', v) })
onBeforeUnmount(() => {
  pio?.disconnect()
  if (import.meta.client) document.body.classList.remove('sticky-on')
})

useHead({ title: 'Tu carrito — AMANTI' })
</script>

<template>
  <div class="wrap">
    <div class="benefits">
      <div class="b"><span class="e">🚚</span> Envío gratis desde ${{ FREE_SHIPPING_THRESHOLD }}</div>
      <div class="b"><span class="e">🕵️</span> 100% Discreto</div>
      <div class="b"><span class="e">💳</span> Facilidades de Pago</div>
    </div>
    <PromoBanners v-if="MOSTRAR_CUPONES" />

    <div class="breadcrumb"><NuxtLink to="/">AMANTI</NuxtLink><span class="sep">›</span><span>Tu Carrito</span></div>
    <h1 style="font-size:clamp(1.7rem,4vw,2.4rem);text-transform:uppercase;margin-bottom:6px">Tu Carrito</h1>

    <div v-if="status === 'success'" class="statusmsg ok">✓ ¡Pago aprobado! Gracias por tu compra 💜</div>
    <div v-else-if="status === 'failure'" class="statusmsg bad">El pago no se completó. Intenta de nuevo o escríbenos por WhatsApp.</div>
    <div v-else-if="status === 'pending'" class="statusmsg ok">Tu pago está pendiente de confirmación.</div>

    <!-- hasta que el cliente lea el carrito no sabemos si está vacío -->
    <div v-if="!ready" class="cartload" aria-live="polite">Cargando tu carrito…</div>

    <!-- empty -->
    <div v-else-if="cart.isEmpty" class="emptybox beat" style="margin:30px 0 10px">
      <div class="e">🛒</div>
      <h3>Tu carrito está vacío</h3>
      <p style="opacity:.7;margin:8px 0 16px">Explora la tienda y encuentra algo que te encante.</p>
      <NuxtLink to="/tienda" class="btn">Ir a la tienda</NuxtLink>
      <p style="opacity:.7;margin:14px 0 0;font-size:.9rem">¿Ya tienes cuenta? <NuxtLink to="/cuenta" style="color:var(--magenta);font-weight:700;text-decoration:underline">Inicia sesión</NuxtLink> para un checkout más rápido.</p>
    </div>

    <!-- cart -->
    <div v-else class="cartlayout">
      <div>
        <div v-if="cart.hasUnavailableItems" class="statusmsg bad" role="alert">
          <strong>Hay productos agotados en tu carrito.</strong>
          <p>Retíralos para continuar con el pedido.</p>
          <ul><li v-for="item in cart.unavailableItems" :key="item.slug">{{ item.name }}</li></ul>
          <button class="btn light" @click="cart.unavailableItems.forEach(item => cart.removeItem(item.slug))">Retirar productos agotados</button>
        </div>
        <table class="carttable">
          <thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Total</th><th></th></tr></thead>
          <TransitionGroup name="cartrow" tag="tbody">
            <tr v-for="i in cart.items" :key="i.slug">
              <td>
                <div class="citem">
                  <div class="th" :style="{ background: i.bg }">{{ i.emoji }}</div>
                  <div>
                    <div class="nm">{{ i.name }}</div>
                    <strong v-if="cart.isUnavailable(i.slug)">Agotado</strong>
                    <div class="br">AMANTI</div>
                  </div>
                </div>
              </td>
              <td data-label="Precio">{{ peso(i.price) }}</td>
              <td data-label="Cantidad">
                <div class="cqty">
                  <button @click="cart.updateQuantity(i.slug, i.quantity - 1)" aria-label="Quitar uno">−</button>
                  <span>{{ i.quantity }}</span>
                  <button @click="cart.updateQuantity(i.slug, i.quantity + 1)" :disabled="cart.isUnavailable(i.slug)" aria-label="Agregar uno">+</button>
                </div>
              </td>
              <td data-label="Total">{{ peso(i.price * i.quantity) }}</td>
              <td class="crm-cell"><button class="crm" @click="cart.removeItem(i.slug)" aria-label="Quitar">✕</button></td>
            </tr>
          </TransitionGroup>
        </table>
      </div>

      <!-- summary -->
      <aside class="summary">
        <h3>Resumen del Pedido</h3>

        <!-- Barra de envío gratis con faltante exacto -->
        <div class="freeship" aria-live="polite" :class="{ done: freeLeft === 0 }">
          <p class="fs-msg" v-if="freeLeft > 0">Te faltan <b>{{ peso(freeLeft) }}</b> para recibir tu pedido con <b>envío gratis</b>.</p>
          <p class="fs-msg" v-else>¡Ya tienes <b>envío gratis</b>!</p>
          <div class="cd-track"><div class="cd-fill" :style="{ width: freePct + '%' }"></div></div>
        </div>

        <CartShippingPick :busy="couponBusy || loading || stripeLoading" />

        <!-- Cupón de descuento. Durante una campaña global el servidor no los
             acepta (el precio ya viene rebajado), así que ni se ofrece el campo. -->
        <div v-if="CUPONES_ACEPTADOS && !cart.bundles.discount" class="couponbox">
          <div v-if="cart.coupon" class="coupon-applied">
            <span class="ca-info">✓ Cupón <b>{{ cart.coupon.code }}</b> aplicado</span>
            <button type="button" class="ca-remove" @click="removeCoupon">Quitar</button>
          </div>
          <template v-else>
            <label class="coupon-label" for="coupon">Código de descuento</label>
            <div class="coupon-row">
              <input id="coupon" v-model="couponInput" type="text" placeholder="Ej. AMANTI15"
                     autocapitalize="characters" autocomplete="off" :disabled="couponBusy"
                     @keyup.enter="applyCoupon" aria-label="Código de descuento" />
              <button type="button" class="btn coupon-apply" :disabled="couponBusy || !couponInput.trim()" @click="applyCoupon">
                {{ couponBusy ? '…' : 'Aplicar' }}
              </button>
            </div>
            <p v-if="couponMsg" class="coupon-msg" :class="{ bad: couponErr }">{{ couponMsg }}</p>
          </template>
        </div>

        <div class="sline"><span>Subtotal</span><span>{{ peso(cart.totalPrice) }}</span></div>
        <div v-for="offer in cart.bundles.applied" :key="offer.id" class="sline discount">
          <span>{{ offer.name }} <small v-if="offer.count > 1">× {{ offer.count }}</small></span>
          <span class="disc-val">−{{ peso(offer.amount) }}</span>
        </div>
        <div v-if="cart.discount > 0 && !cart.bundles.discount" class="sline discount">
          <span>Descuento <b class="cpill">{{ cart.coupon?.code }}</b></span>
          <span class="disc-val">−{{ peso(cart.discount) }}</span>
        </div>
        <div class="sline"><span>Envío</span><span>{{ envioTexto }}</span></div>
        <div class="sline total"><span>Total</span><span class="totalval" :class="{ pulse: totalPulse }">{{ peso(totalAPagar) }}</span></div>

        <!-- Direccion de envio. Va ANTES del boton de pagar a proposito: sin
             esto el pedido se cobra y no hay a donde mandarlo. -->
        <div id="envio-form" class="enviobox">
          <p class="envio-tit">📦 ¿A dónde te lo enviamos?</p>
          <input v-model="envio.email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="Tu correo *" aria-label="Tu correo" @blur="guardarEnvio" />
          <input v-model="envio.recipient" type="text" maxlength="80" placeholder="Nombre de quien recibe *" aria-label="Nombre de quien recibe" @blur="guardarEnvio" />
          <input v-model="envio.phone" type="tel" inputmode="tel" maxlength="20" placeholder="Teléfono (para la entrega) *" aria-label="Teléfono" @blur="guardarEnvio" />
          <input v-model="envio.line1" type="text" maxlength="120" placeholder="Calle y número *" aria-label="Calle y número" @blur="guardarEnvio" />
          <input v-model="envio.colonia" type="text" maxlength="80" placeholder="Colonia" aria-label="Colonia" @blur="guardarEnvio" />
          <div class="envio-fila">
            <input v-model="envio.city" type="text" maxlength="60" placeholder="Ciudad *" aria-label="Ciudad" @blur="guardarEnvio" />
            <input v-model="envio.state" type="text" maxlength="60" placeholder="Estado *" aria-label="Estado" @blur="guardarEnvio" />
          </div>
          <div class="envio-fila">
            <input v-model="envio.postal_code" type="text" inputmode="numeric" maxlength="5" placeholder="C.P. *" aria-label="Código postal" @blur="guardarEnvio" />
            <input v-model="envio.line2" type="text" maxlength="120" placeholder="Interior, referencias" aria-label="Interior o referencias" @blur="guardarEnvio" />
          </div>
          <p class="envio-nota">Los campos con * son necesarios para poder entregarte.</p>
        </div>

        <!-- Modo regalo -->
        <div class="giftbox">
          <label class="gift-toggle">
            <input type="checkbox" v-model="cart.gift.isGift" />
            <span>🎁 ¿Es un regalo?</span>
          </label>
          <div v-if="cart.gift.isGift" class="gift-fields">
            <p class="gift-note">Llega en caja neutra y sin precios — perfecto para regalar 💜</p>
            <input v-model="cart.gift.recipient" type="text" maxlength="80" placeholder="Para (nombre, opcional)" aria-label="Para" />
            <input v-model="cart.gift.sender" type="text" maxlength="80" placeholder="De (tu nombre, opcional)" aria-label="De" />
            <textarea v-model="cart.gift.message" rows="2" maxlength="280" placeholder="Mensaje de regalo (opcional)" aria-label="Mensaje de regalo"></textarea>
          </div>
        </div>

        <div v-if="errorMsg" class="statusmsg bad" style="font-size:.86rem">{{ errorMsg }}</div>

        <div class="paytrust"><span class="pt-disc">Entrega discreta en caja sin logotipo</span></div>
        <h3 class="methods-heading">Elige cómo pagar</h3>
        <button ref="payBtnEl" class="btn magenta block" :disabled="loading || speiBusy || cart.hasUnavailableItems" @click="checkout">
          {{ loading ? 'Redirigiendo…' : 'Tarjeta de crédito o débito' }}
        </button>
        <button class="btn block transfer-btn" :disabled="loading || speiBusy || cart.hasUnavailableItems" @click="openSpei" :aria-expanded="!!spei">
          {{ speiBusy ? 'Preparando transferencia…' : 'SPEI' }}
        </button>
        <section v-if="spei" class="transfer-panel" tabindex="-1" ref="transferBox" aria-label="Datos para transferencia SPEI">
          <h3>Transferencia SPEI</h3>
          <p>Transfiere <strong>{{ peso(spei.total) }} MXN</strong> desde tu app bancaria.</p>
          <dl>
            <dt>Banco</dt><dd>{{ spei.bank }}</dd>
            <dt>Beneficiario</dt><dd>{{ spei.holder }}</dd>
            <dt>CLABE</dt><dd>{{ spei.clabe }} <button type="button" @click="copySpei(spei.clabe, 'CLABE')">Copiar CLABE</button></dd>
            <dt>Concepto de pago</dt><dd>{{ spei.concept }} <button type="button" @click="copySpei(spei.concept, 'Concepto')">Copiar concepto</button></dd>
          </dl>
          <span role="status">{{ copyStatus }}</span>
          <p>Usa el concepto exacto y guarda tu comprobante. Tu pedido quedará pendiente hasta que confirmemos el depósito. Si ya transferiste, evita pagar de nuevo.</p>
        </section>
        <button v-if="stripeEnabled" class="btn block" style="background:var(--purple,#5E1B33);color:#fff" :disabled="stripeLoading || cart.hasUnavailableItems" @click="checkoutStripe">
          {{ stripeLoading ? 'Redirigiendo…' : 'Pagar con tarjeta 💳' }}
        </button>
        <button class="btn wa block" :disabled="loading || speiBusy || cart.hasUnavailableItems" @click="orderWhatsApp">WhatsApp</button>
        <NuxtLink to="/tienda" class="btn light block">Seguir Comprando</NuxtLink>
      </aside>
    </div>

  </div>

  <!-- barra de pago fija: solo móvil y solo mientras el botón real no se ve -->
  <ClientOnly>
    <Transition name="sticky">
      <div v-if="showPayBar && !cart.isEmpty" class="stickybuy cartbar">
        <div class="sb-info">
          <span class="sb-meta">Total</span>
          <b class="cb-total">{{ peso(totalAPagar) }}</b>
        </div>
        <button class="btn magenta sb-btn" :disabled="loading || speiBusy || cart.hasUnavailableItems" @click="choosePayment">Elegir pago</button>
      </div>
    </Transition>
  </ClientOnly>

  <!-- más vendidos -->
  <section class="section">
    <div class="wrap">
      <div class="sec-head"><h2>Más vendidos</h2></div>
      <div class="rail">
        <ProductCard v-for="p in masVendido" :key="p.slug" :product="p" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.methods-heading{font-size:1.1rem;margin:16px 0 10px}
.summary .transfer-btn{background:#fffaf7;color:#70132f;border:1px solid #70132f;margin:10px 0}
.transfer-panel{padding:16px;background:#fff8f4;border:1px solid #ebcdc9;border-radius:14px;color:#5d1731;margin:10px 0 16px;font:15px/1.5 system-ui;text-align:left;overflow-wrap:anywhere}
.transfer-panel dt{font-size:13px;margin-top:10px}
.transfer-panel dd{margin:0;font-weight:600;user-select:all;font-variant-numeric:tabular-nums}
.transfer-panel button{display:block;color:inherit;background:transparent;text-decoration:underline;border:0;min-height:44px;cursor:pointer;padding:0 6px}
.transfer-panel p{margin:8px 0}
</style>
