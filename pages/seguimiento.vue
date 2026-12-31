<script setup lang="ts">
useHead({title:'Rastrear mi pedido | Amanti',meta:[{name:'robots',content:'noindex'}]})
const folio=ref('')
const email=ref('')
const error=ref('')
const busy=ref(false)
const info=ref<{estado:string;salida:string|null;guia:string|null}|null>(null)
async function consultar(){
  if(busy.value)return
  info.value=null
  error.value=''
  busy.value=true
  try{
    info.value=await $fetch('/api/seguimiento',{method:'POST',body:{folio:folio.value,email:email.value}})
  }catch(e:any){
    error.value=[400,404].includes(e.statusCode||e.status)?'Revisa el folio y el correo de compra. No encontramos una coincidencia.':'No pudimos consultar el pedido. Intenta de nuevo en un momento.'
  }finally{busy.value=false}
}
</script>
<template>
<section class="track-order">
  <span>AMANTI · ENVÍOS</span>
  <h1>Rastrear <em>mi pedido</em></h1>
  <p>Usa el folio que empieza con AM y el correo de compra. El concepto numérico SPEI es solo para el banco. Puedes consultar sin iniciar sesión.</p>
  <form @submit.prevent="consultar" @input="info=null;error=''">
    <label>Folio del pedido<input required v-model.trim="folio" placeholder="AM123456789ABC" maxlength="40" :disabled="busy" autocapitalize="characters"></label>
    <label>Correo de compra<input type="email" autocomplete="email" required v-model.trim="email" maxlength="254" :disabled="busy"></label>
    <button :disabled="busy">{{busy?'Consultando…':info?'Actualizar estado':'Consultar pedido'}}</button>
  </form>
  <p v-if="error" role="alert">{{error}}</p>
  <div v-if="info" role="status">
    <strong>{{info.estado}}</strong>
    <p v-if="info.salida">Salida el {{new Date(info.salida).toLocaleDateString('es-MX',{timeZone:'America/Mexico_City',dateStyle:'long'})}}</p>
    <p v-if="info.guia">Guía · <b>{{info.guia}}</b></p>
    <p v-else-if="info.salida">Escríbenos para solicitar tu guía.</p>
    <p v-else-if="info.estado==='Cancelado'">Ya no uses esta referencia para pagar. Si hiciste un depósito, contáctanos.</p>
  </div>
  <p>¿Necesitas tu folio o tu guía? <NuxtLink to="/contacto">Escríbenos por WhatsApp</NuxtLink></p>
</section>
</template>
<style scoped>
.track-order{max-width:540px;margin:clamp(24px,6vw,76px) auto;padding:clamp(22px,5vw,46px);border-radius:26px;background:linear-gradient(150deg,#ffede6,#fff 60%);color:#631730;box-shadow:0 12px 44px #6416280b}
span{font:600 11px system-ui;letter-spacing:.18em}h1{font-size:clamp(30px,5vw,43px);line-height:1.08;margin:14px 0}em,a{color:#ac2042}p{font:15px/1.55 system-ui;margin:14px 0}label{display:block;font:600 14px system-ui;margin:18px 0}input,button{display:block;width:100%;box-sizing:border-box;padding:13px 15px;border-radius:12px;font:16px system-ui;margin-top:7px;border:1px solid #e5ced2;color:inherit;background:white}button{cursor:pointer;border:none;border-radius:30px;background:#791339;color:white;font-weight:600}button:disabled{opacity:.7}div{overflow-wrap:anywhere;background:#fff2e9;padding:20px;border-radius:16px;margin-top:22px}a{text-decoration:underline}
</style>
