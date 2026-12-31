<script setup lang="ts">
useHead({ title: 'Términos y condiciones — AMANTI' })
const config = useRuntimeConfig()
const wa = `https://wa.me/${config.public.whatsappPhone}`
</script>
<template>
  <PageHeader title="Términos y Condiciones" current="Términos" />
  <div class="prose">
    <p class="lead">Estos Términos y Condiciones regulan el uso del sitio amanti.mx y la compra de productos. Al usar el sitio y comprar, aceptas estos Términos.</p>

    <h2>Mayoría de edad</h2>
    <p>El sitio comercializa productos para adultos. Al comprar declaras que tienes al menos 18 años y capacidad legal para contratar. AMANTI puede cancelar pedidos cuando existan motivos razonables para dudar de la mayoría de edad del comprador.</p>

    <h2>Productos y disponibilidad</h2>
    <p>Los productos están sujetos a disponibilidad. Procuramos que imágenes y descripciones sean exactas; pueden existir variaciones menores de color o presentación. Los precios están en pesos mexicanos (MXN) e incluyen IVA salvo que se indique lo contrario. AMANTI puede modificar precios y disponibilidad en cualquier momento; aplica el precio vigente al confirmar el pedido.</p>

    <h2>Pedidos y confirmación</h2>
    <p>Al realizar un pedido recibirás una confirmación. El contrato de compraventa se forma cuando AMANTI confirma el envío. AMANTI puede rechazar o cancelar pedidos por falta de existencias, errores de precio/información o sospecha de fraude.</p>

    <h2>Precios, pagos y facturación</h2>
    <p>Aceptamos tarjeta de crédito o débito procesada por PayPal, transferencias SPEI y pedidos por WhatsApp. Los pedidos por SPEI se confirman al verificar el depósito. Los pagos se procesan mediante plataformas de terceros sujetas a sus propios términos. Para factura, escríbenos a hola@amanti.mx con tu pedido y tus datos fiscales dentro del mismo mes de la compra.</p>

    <h2>Envíos</h2>
    <p>Los envíos se rigen por la Política de Envíos del sitio y se entregan en empaque discreto. Los tiempos son estimados y pueden variar por causas ajenas a AMANTI.</p>

    <h2>Cambios y devoluciones</h2>
    <p>Por tratarse de productos de uso íntimo, por salud e higiene los productos abiertos, usados o sin sello/empaque sanitario no admiten cambio ni devolución, salvo defecto de fábrica. Consulta la Política de Garantías y Devoluciones. Lo anterior sin perjuicio de los derechos que otorga la Ley Federal de Protección al Consumidor.</p>

    <h2>Propiedad intelectual</h2>
    <p>Todo el contenido del sitio (marca, logotipos, textos, imágenes, diseño) es propiedad de AMANTI o se usa bajo licencia y está protegido por la ley. Queda prohibida su reproducción sin autorización.</p>

    <h2>Limitación de responsabilidad</h2>
    <p>AMANTI no es responsable por el uso indebido de los productos, que deben usarse conforme a sus instrucciones. No se garantiza que el sitio esté libre de interrupciones o errores.</p>

    <h2>Privacidad</h2>
    <p>El tratamiento de tus datos se rige por el Aviso de Privacidad del sitio.</p>

    <h2>Legislación y jurisdicción</h2>
    <p>Estos Términos se rigen por las leyes de los Estados Unidos Mexicanos. Para cualquier controversia, las partes se someten a los tribunales competentes de Morelia, Michoacán, salvo que la ley disponga otro fuero. En materia de consumo es competente la PROFECO.</p>

    <h2>Contacto</h2>
    <p>Dudas sobre estos Términos: hola@amanti.mx · <a :href="wa" target="_blank" rel="noopener">WhatsApp</a>.</p>

    <p style="opacity:.6;font-size:.86rem">Última actualización: 20 de junio de 2026. Documento sujeto a revisión.</p>
  </div>
</template>
