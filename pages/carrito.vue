<script setup lang="ts">
import { campaignHeaders } from '~/utils/orderCampaign'
import {suggestDestination,addressOnly} from '~/utils/deliveryHint'
import {readCardAttempt, matchesPaidCart} from '~/utils/cardReturn'
import {folioSpei, basketDigest, pendingReference, readPending, sameBasket, type PendingSpei} from '~/utils/speiSession'
import { FREE_SHIPPING_THRESHOLD } from '~/utils/shipping'
const route = useRoute()
const cart = useCartStore()
const { products } = useProducts()
// Conserva centavos del cupón: el total visible debe coincidir con la pasarela.
const peso = (n: number) => '$ ' + n.toLocaleString('es-MX', { maximumFractionDigits: 2 })
const photo = (slug:string) => products.find(p=>p.slug===slug)?.images?.[0]
const analytics = useAnalytics()
// Con sesion el correo sale de la cuenta; sin ella, del formulario de envio.
const usuario = useSupabaseUser()

// Umbral de envío gratis (regla compartida con el servidor): barra de progreso motivacional.
const freeLeft = computed(() => cart.freeShippingRemaining)
const freePct = computed(() => Math.min(100, Math.floor((cart.totalWithDiscount / FREE_SHIPPING_THRESHOLD) * 100)))

const loading = ref(false)

const errorMsg = ref('')
const status = ref('')
const paidCode=ref('')
const cancelledCode=ref('')
const cardKey='amanti_card_attempt'
const checkingCard=ref(false)

async function checkCardReturn(){
  if(checkingCard.value)return
  const order=route.query.order
  let raw=null
  try{raw=sessionStorage.getItem(cardKey)}catch{}
  const attempt=readCardAttempt(raw,order)
  if(!attempt){
    status.value='unknown'
    return
  }
  checkingCard.value=true
  status.value='pending'
  try {
    const {orderId,paypalOrderId}=attempt
    const receipt=await $fetch('/api/card-receipt',{method:'POST',body:{orderId,paypalOrderId},timeout:8000})
    if(!receipt.paid)return
    const snapshot=basketSnapshot.value
    const digest=await basketDigest(snapshot)
    if(sessionStorage.getItem(cardKey)!==raw || route.query.order!==order){
      status.value='unknown'
      return
    }
    sessionStorage.removeItem(cardKey)
    paidCode.value='AM'+orderId.replace(/-/g,'').slice(0,12).toUpperCase()
    status.value='success'
    if(snapshot===basketSnapshot.value && matchesPaidCart(attempt,receipt,digest)){
      const items=[...cart.items]
      const amount=cart.totalWithDiscount
      cart.clearCart()
      if(items.length)analytics.purchase(orderId,amount,items)
    }
  }catch{
    if(status.value!=='success')status.value='retry'
  }finally{checkingCard.value=false}
}

const ready = ref(false)
onMounted(() => {
  ready.value=true
  nextTick(goTop)
  cart.refreshPrices()
  if(route.query.status==='failure')status.value='failure'
  if(route.query.status==='success'||route.query.status==='pending')void checkCardReturn()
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
    const snapshot=basketSnapshot.value
    const total=totalAPagar.value
    const res = await $fetch<{ url:string; orderId:string; paypalOrderId:string }>('/api/paypal-checkout', { headers: campaignHeaders(), method: 'POST', body })
    if (res?.url) {
      const basket=await basketDigest(snapshot)
      try{sessionStorage.setItem(cardKey,JSON.stringify({orderId:res.orderId,paypalOrderId:res.paypalOrderId,total,basket}))}catch{}
      window.location.href=res.url
    }
    else errorMsg.value = 'No se recibió el enlace de pago.'
  } catch (e: any) {
    errorMsg.value = e?.data?.message || 'No se pudo iniciar el pago. Intenta de nuevo o usa WhatsApp.'
  } finally {
    loading.value = false
  }
}
const spei = ref<{ id:string; bank: string; holder: string; clabe: string; concept: string; total: number } | null>(null)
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
      const result = await $fetch('/api/spei', { headers: campaignHeaders(), method: 'POST', body: {
        items: cart.items.map(({slug, quantity}) => ({slug, quantity})),
        gift: cart.gift, coupon: cart.coupon?.code, envio: envio.value,
      } })
      if (key !== paymentKey.value) return
      if (Math.round(result.total * 100) !== Math.round(totalAPagar.value * 100) || !(result.total > 0)) {
        errorMsg.value = 'El total cambió. Actualiza el carrito antes de transferir.'
        return
      }
      const digest=await basketDigest(basketSnapshot.value)
      if(key!==paymentKey.value)return
      pending.value=pendingReference(result,digest)
      reported.value=''
      cancelledCode.value=''
      try {
        sessionStorage.removeItem('amanti_spei_report')
        sessionStorage.setItem(pendingKey,JSON.stringify(pending.value))
      } catch {}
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

const step = ref(1)
const method = ref('card')
const busy = computed(()=>loading.value || speiBusy.value || checkingCard.value)
const saved = ref<typeof envio.value>()
const postalTouched=ref(false)
const postalError=computed(()=>postalTouched.value && !/^\d{5}$/.test(envio.value.postal_code.trim()))
function useSavedAddress(){
  if(!saved.value)return
  Object.assign(envio.value,addressOnly(saved.value))
  postalTouched.value=false
  guardarEnvio()
  nextTick(()=>document.getElementById('delivery-postal')?.focus())
}
const reported = ref('')
const pendingKey='amanti_spei_pending'
const pending=ref<PendingSpei|null>(null)
const basketSnapshot=computed(()=>JSON.stringify([
  cart.items.map(i=>[i.slug,i.quantity,i.price]),cart.gift,cart.coupon?.code,totalAPagar.value
]))
const recovering=computed(()=>pending.value && !(step.value===3 && method.value==='spei' && spei.value))
function forgetReference(){
  pending.value=null
  spei.value=null
  try{sessionStorage.removeItem(pendingKey)}catch{}
}
async function cancelTransfer(){
  const order=pending.value
  if(!order||busy.value)return
  if(!window.confirm('¿Cancelar '+order.concept+'? Hazlo solo si todavía no transferiste. Tus productos seguirán en el carrito.'))return
  const email=envio.value.email.trim() || window.prompt('Escribe el correo con el que creaste el pedido.')
  if(!email)return
  loading.value=true
  try{
    await $fetch('/api/spei-cancelar',{method:'POST',body:{id:order.id,email}})
    cancelledCode.value=folioSpei(order.id)
    loading.value=false
    restart()
  }catch{errorMsg.value='No se pudo cancelar. Verifica el correo y consulta tu pedido antes de volver a pagar.'}
  finally{loading.value=false}
}
function restart(){
  if(busy.value)return
  forgetReference()
  method.value='spei'
  go(1)
}
function resumeTransfer(){
  if(busy.value || !spei.value)return
  method.value='spei'
  go(3)
}
onMounted(()=>{ if(envioCompleto.value) saved.value={...envio.value}
  try { pending.value=readPending(sessionStorage.getItem(pendingKey)) } catch {}
  if(!pending.value)try { reported.value = sessionStorage.getItem('amanti_spei_report') || '' } catch {}
})
function go(n:number){
  if(busy.value)return
  if(n>1 && !checkAvailability())return
  if(n===3){
    guardarEnvio()
    if(!envioCompleto.value){errorMsg.value='Revisa '+faltaEnvio.value.join(', ');return}
  }
  if(n===2 && step.value===1 && envioCompleto.value)saved.value={...envio.value}
  step.value=n
  errorMsg.value=''
  nextTick(()=>{document.getElementById('express')?.focus({preventScroll:true});goTop()})
}
async function report(){
  if(!pending.value || busy.value)return
  loading.value=true
  errorMsg.value=''
  const order=pending.value
  try{
    await $fetch('/api/spei-aviso',{method:'POST',body:{id:order.id}})
    reported.value=folioSpei(order.id)
    try{sessionStorage.setItem('amanti_spei_report',reported.value)}catch{}
    const snapshot=basketSnapshot.value
    const digest=await basketDigest(snapshot)
    if(snapshot===basketSnapshot.value && sameBasket(order,digest,totalAPagar.value))cart.clearCart()
    forgetReference()
    step.value=1
    goTop()
  }catch{errorMsg.value='No pudimos registrar el aviso. Conserva tu comprobante y vuelve a intentarlo sin transferir otra vez.'}
  finally{loading.value=false}
}
function goTop(){window.scrollTo(0,0)}
function submitDelivery(){
 const form=document.getElementById('envio-form') as HTMLFormElement | null
 form?.requestSubmit()
}
function next(){
 if(busy.value)return
 if(step.value<3)return go(step.value+1)
 if(method.value==='card')return checkout()
 if(method.value==='spei')return spei.value?report():openSpei()
 loading.value=true
 orderWhatsApp().finally(()=>loading.value=false)
}
const cta=computed(()=>step.value===1?'Continuar con mi compra':step.value===2?'Elegir forma de pago':method.value==='card'?'Pagar con tarjeta':method.value==='spei'?spei.value?'Ya hice mi transferencia':'Ver datos para transferir':'Continuar por WhatsApp')
useHead({title:'Tu carrito — AMANTI'})
</script>
<template>
<div class="express-bg"><section class="express" id="express" tabindex="-1">
<p v-if="status==='success'" role="status">Pago aprobado. Guarda tu folio <strong>{{paidCode}}</strong> para consultar el envío.</p>
<p v-if="cancelledCode" role="status">Pedido {{cancelledCode}} cancelado. Ya no uses ese concepto de pago.</p>
<p v-if="paidCode || reported || pending"><NuxtLink class="link" to="/seguimiento">Consultar mi pedido</NuxtLink> con el folio y mi correo.</p>
<p v-else-if="status==='failure'">El pago no se completó. Puedes volver a intentarlo.</p>
<p v-else-if="status==='unknown'" role="status">No podemos verificar este pago en esta pestaña. Si ya pagaste, revisa tu correo o escríbenos antes de volver a pagar.</p>
<p v-if="reported" role="status">Aviso de transferencia recibido · Folio {{reported}}. Tu pedido queda pendiente de verificación bancaria. No repitas el pago.</p>
<section v-if="status==='pending'||status==='retry'" class="transfer-panel recovery">
<h1 role="status">{{checkingCard?'Verificando tu pago…':'Pago por confirmar'}}</h1>
<p v-if="!checkingCard">Aún no podemos confirmar el pago. No vuelvas a pagar. Revisa tu correo o consulta el estado aquí.</p>
<button class="notice" v-if="!checkingCard" @click="checkCardReturn">Consultar estado</button>
<NuxtLink class="link" to="/tienda">Volver a la tienda</NuxtLink>
</section>
<section v-else-if="ready && recovering && pending" class="transfer-panel recovery" aria-label="Transferencia pendiente">
<h1>¿Ya hiciste la transferencia?</h1>
<p>Folio {{folioSpei(pending.id)}} · Concepto SPEI <strong>{{pending.concept}}</strong> por <strong>{{peso(pending.total)}} MXN</strong>.</p>
<p>Si ya transferiste, avísanos aquí. Verificaremos el depósito antes de enviar tu pedido. Evita pagar dos veces.</p>
<p v-if="errorMsg" role="alert">{{errorMsg}}</p>
<button class="notice" :disabled="busy" @click="report">{{busy?'Un momento…':'Ya hice mi transferencia'}}</button>
<button v-if="spei" class="link" :disabled="busy" @click="resumeTransfer">Volver a los datos de transferencia</button>
<button type="button" class="link" :disabled="busy" @click="cancelTransfer">Cancelar pedido SPEI</button>
<button class="link" :disabled="busy" @click="restart">No he transferido. Volver al carrito</button>
</section>
<template v-else-if="ready && cart.items.length">
<nav aria-label="Pasos de compra"><button v-for="(name,i) in ['Carrito','Entrega','Pago']" :key="name" :aria-current="step===i+1?'step':undefined" :disabled="i+1>=step || busy" @click="go(i+1)">{{i+1}} · {{name}}</button></nav>
<h1>{{['Tu carrito','¿Dónde lo recibes?','¿Cómo quieres pagar?'][step-1]}}</h1>
<div class="split"><div>
<template v-if="step===1">
<div v-for="i in cart.items" :key="i.slug" class="line">
<img v-if="photo(i.slug)" :src="photo(i.slug)" alt=""/>
<div><NuxtLink :to="'/tienda/'+i.slug">{{i.name}}</NuxtLink>
<div class="qty"><button aria-label="Quitar uno" @click="cart.updateQuantity(i.slug,i.quantity-1)">−</button>{{i.quantity}}<button aria-label="Añadir uno" :disabled="cart.isUnavailable(i.slug)" @click="cart.updateQuantity(i.slug,i.quantity+1)">+</button>
<button class="link" @click="cart.removeItem(i.slug)">Quitar</button></div></div>
<b>{{cart.isUnavailable(i.slug)?'Agotado':peso(i.price*i.quantity)}}</b></div>
<p v-if="freeLeft">Te faltan {{peso(freeLeft)}} para el envío gratis.</p><p v-else>Tu pedido tiene envío gratis.</p>
<progress :value="freePct" max="100" aria-label="Progreso para envío gratis"></progress>
<CartShippingPick/>
<NuxtLink class="link" to="/tienda">Seguir comprando</NuxtLink>
</template>
<form v-else-if="step===2" id="envio-form" @submit.prevent="go(3)" @focusout="guardarEnvio">
<label>Dirección completa<input v-model="envio.line1" required autocomplete="address-line1" maxlength="120" placeholder="Calle y número exterior"></label>
<button v-if="saved && suggestDestination(saved,envio)" class="saved" type="button" @click="useSavedAddress">Usar dirección guardada · {{saved.line1}}, {{saved.city}} · CP {{saved.postal_code}}</button>
<div class="pair"><label>Ciudad<input v-model="envio.city" required maxlength="60" autocomplete="address-level2"></label>
<label>Código postal<input id="delivery-postal" v-model.trim="envio.postal_code" required :aria-invalid="postalError" :aria-describedby="postalError?'postal-error':undefined" @blur="postalTouched=true" @invalid="postalTouched=true" pattern="[0-9]{5}" title="Escribe los cinco dígitos" placeholder="5 dígitos" inputmode="numeric" autocomplete="postal-code"><small v-if="postalError" id="postal-error" role="alert">Escribe exactamente 5 dígitos, incluidos los ceros al inicio.</small></label></div>
<div class="pair"><label>Estado<input v-model="envio.state" required maxlength="60" autocomplete="address-level1"></label><label>Colonia<input v-model="envio.colonia" maxlength="80" autocomplete="address-level3" placeholder="Si falta arriba"></label></div>
<label>Interior o referencias (opcional)<input v-model="envio.line2" autocomplete="address-line2" maxlength="120"></label>
<label>Nombre de quien recibe<input v-model="envio.recipient" required autocomplete="name" maxlength="80"></label>
<div class="pair contact"><label>Celular<input v-model="envio.phone" required type="tel" autocomplete="tel" maxlength="20"></label>
<label>Correo electrónico<input v-model="envio.email" required type="email" autocomplete="email" maxlength="120"></label></div>
        <div class="giftbox">
          <label class="gift-toggle">
            <input type="checkbox" v-model="cart.gift.isGift" />
            <span>¿Es un regalo?</span>
          </label>
          <div v-if="cart.gift.isGift" class="gift-fields">
            <p class="gift-note">Llega en caja neutra y sin precios — perfecto para regalar</p>
            <input v-model="cart.gift.recipient" type="text" maxlength="80" placeholder="Para (nombre, opcional)" aria-label="Para" />
            <input v-model="cart.gift.sender" type="text" maxlength="80" placeholder="De (tu nombre, opcional)" aria-label="De" />
            <textarea v-model="cart.gift.message" rows="2" maxlength="280" placeholder="Mensaje de regalo (opcional)" aria-label="Mensaje de regalo"></textarea>
          </div>
        </div>
</form>
<template v-else>
<div class="address">{{envio.recipient}} · {{envio.line1}} {{envio.colonia}} {{envio.line2}}, {{envio.city}}, {{envio.state}} <b>CP {{envio.postal_code}}</b> <button class="link" @click="go(2)">Editar</button></div>
<label v-for="m in [['card','Tarjeta de crédito o débito'],['spei','Transferencia SPEI'],['wa','WhatsApp']]" :key="m[0]" class="method" :class="{chosen:method===m[0]}"><input v-model="method" type="radio" name="method" :disabled="busy" :value="m[0]">{{m[1]}}</label>
<div v-if="method==='spei'">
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
          <p>Escribe solo el número del concepto en tu app bancaria. Guarda tu comprobante.</p>
          <p>Folio para seguimiento <strong>{{folioSpei(spei.id)}}</strong></p>
          <p> Tu pedido quedará pendiente hasta que confirmemos el depósito. Si ya transferiste, evita pagar de nuevo.</p>
          <button type="button" class="link" :disabled="busy" @click="cancelTransfer">Cancelar pedido SPEI</button>
        </section>
</div></template>
</div>
<aside><h2>Tu pedido</h2>
<p v-if="step===3">Usaremos tu correo para la confirmación de compra. Para consultar tu envío, guarda tu folio.</p>
<template v-if="step>1"><p v-for="i in cart.items" :key="i.slug">{{i.quantity}} × {{i.name}}</p></template>
<p v-for="offer in cart.bundles.applied" :key="offer.id">Precio de paquete aplicado · {{offer.name}} × {{offer.count}}</p>
<div>Productos <b>{{peso(cart.totalWithDiscount)}}</b></div>
<div>Envío <b>{{envioTexto}}</b></div>
<div class="sum">Total <b>{{peso(totalAPagar)}} MXN</b></div>
<div class="action"><p role="alert" v-if="errorMsg || cart.hasUnavailableItems">{{errorMsg || 'Retira los productos agotados para continuar.'}}</p>
<button :form="step===2?'envio-form':undefined" :type="step===2?'submit':'button'" :disabled="busy || cart.hasUnavailableItems" @click.prevent="step===2 ? submitDelivery() : next()">{{busy?'Un momento…':cta}}<span class="mobile-total" v-if="!busy && !(method==='spei' && spei && step===3)"> · {{peso(totalAPagar)}}</span></button></div>
<small>Empaque discreto · Sin crear cuenta en Amanti</small>
</aside></div></template>
<div v-else-if="ready"><h1 v-if="!reported && status!=='success'">Tu carrito está vacío</h1><NuxtLink class="link" to="/tienda">Explorar la tienda →</NuxtLink></div>
</section></div></template>
<style scoped>
.express-bg{background:linear-gradient(130deg,#fff1df,#ffe8dc 60%,#fff6eb);padding:4vw 3vw 100px;min-height:75vh}
.express{max-width:1050px;margin:auto;padding:clamp(18px,4vw,48px);background:#fffcfaf5;color:#47192b;font:15px/1.5 system-ui;border:1px solid white;border-radius:28px;box-shadow:0 20px 66px #77304a10;outline:none;scroll-margin:100px;overflow-wrap:anywhere}
h1,h2{font:normal clamp(28px,3.3vw,40px)/1.15 Georgia;margin:25px 0;color:inherit;text-transform:none}
h2{font-size:26px;margin:0 0 20px}
.split{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);gap:4%}
nav,.line,.qty,aside>div{display:flex;align-items:center;gap:10px}
nav button{flex:1;padding:12px 0;border-bottom:2px solid #e8dada;color:#815c67;font:600 14px system-ui}
nav button[aria-current],.chosen{color:#831642;border-color:#fa663b;background:#ffe4d5;border-radius:12px 12px 0 0}
button{background:none;border:0;cursor:pointer;color:inherit;font:inherit}
.line{padding:12px 0;border-bottom:1px solid #eadbdf;margin-bottom:18px}
.line img{width:18%;aspect-ratio:1;object-fit:contain;border-radius:14px;background:#faf0f2;mix-blend-mode:multiply}
.line b{margin-left:auto;white-space:nowrap}
.qty button{min-width:36px;height:38px;background:#f8eef1;border-radius:20px}
.link,.qty .link,dd button{text-decoration:underline;background:none;font-size:14px;color:#802143}
progress{width:100%;accent-color:#ef6036;height:9px;margin:8px 0 16px}
.recovery{max-width:560px;margin:auto}.recovery button{display:block;margin:12px auto;min-height:44px}.recovery .notice{background:#761339;color:white;padding:12px 24px;border-radius:32px;font-weight:600}
aside,.address,.transfer-panel{padding:22px;background:#f8f2f1;border-radius:20px;align-self:start}
aside>div{justify-content:space-between;margin:14px 0}
aside p{font-size:14px;margin:8px 0}
.sum{padding-top:16px;border-top:1px solid #decacf;font-size:17px}
aside .action{display:block}.action button{width:100%;background:#761339;color:white;padding:16px;border-radius:32px;font-weight:600}
.action button:disabled{opacity:.6}.action p{color:#a12040}small{display:block;text-align:center}
label{display:block;font-size:14px;font-weight:500}
#postal-error{display:block;color:#961637;margin:-6px 0 12px}#delivery-postal[aria-invalid=true]{border-color:#961637}
form input:not([type=checkbox]),textarea,.method,.saved{display:block;font:16px system-ui;padding:13px;border:1px solid #e3d3d9;background:white;width:100%;min-width:0;border-radius:13px;margin:5px 0 14px;color:inherit}
.pair{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(118px,1fr);gap:12px}
.method{display:flex;align-items:center;gap:12px;margin-top:14px;cursor:pointer}.method.chosen,.saved{background:#faedf3;border-color:#8b2049}
input{accent-color:#791339}dd{margin:0 0 10px;font-weight:600}.transfer-panel{margin-top:16px}.transfer-panel p{font-size:14px}
.mobile-total{display:none}@media(max-width:780px){.mobile-total{display:inline}.action button{font-size:14px;padding:13px 8px;min-height:48px}aside .action{padding-right:70px!important}.split,.contact{display:block}.express-bg{padding-bottom:155px}aside{margin-top:22px}aside .action{position:fixed;bottom:0;left:0;right:0;background:#fffaf7;padding:10px 14px calc(10px + env(safe-area-inset-bottom));z-index:95;margin:0}.line{font-size:14px}.qty{gap:4px}.sum{font-size:15px}}
</style>
