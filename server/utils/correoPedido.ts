type Aviso = { tipo:'compra'|'envio'; id:string; email:string; total:number; guia?:string|null; prueba?:boolean }
const origen='contacto@amanti.mx'
const url='https://amanti.mx/seguimiento'
const escapeHtml=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')

export function mensajePedido(a:Aviso){
  const envio=a.tipo==='envio'
  const folio='AM'+a.id.replace(/-/g,'').slice(0,12).toUpperCase()
  const subject=(a.prueba?'[PRUEBA] ':'')+(envio?'Tu pedido está en camino':'Tu compra está confirmada')
  const etapa=envio?'Envío confirmado':'Pago confirmado'
  const titulo=envio?'Ya va en camino.':'Gracias por elegirnos.'
  const intro=envio?'Tu paquete salió de nuestras manos en un empaque discreto. Puedes consultar tu envío con tu folio y el correo de compra.':'Recibimos tu pago y estamos preparando tu pedido. Te escribiremos de nuevo cuando salga. Guarda tu folio para consultar el estado de tu compra.'
  const dato=envio?(a.guia?.trim()||'Consulta la guía con nuestro equipo'):new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(a.total)+' MXN'
  const etiqueta=envio?'Guía de envío':'Total pagado'
  const aviso=a.prueba?'PRUEBA · Datos ficticios. No se realizó ninguna compra ni envío.':''
  const cta=envio?'Consultar envío':'Ver mi pedido'
  const textbody=[aviso,'AMANTI',etapa,titulo,intro,'Folio '+folio,etiqueta+' · '+dato,cta+' '+url,'¿Necesitas ayuda? Responde a este correo.'].filter(Boolean).join('\n\n')
  const htmlbody=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#faf6f2;color:#462938;font:16px Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#faf6f2"><tr><td align="center" style="padding:26px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:540px;border-radius:20px;overflow:hidden">
<tr><td align="center" style="padding:28px 16px;color:#721436;font:24px Georgia,serif;letter-spacing:7px">AMANTI</td></tr>
<tr><td align="center" bgcolor="${envio?'#e2f5ee':'#fff0e7'}" style="padding:32px 20px">
<div style="font: bold 11px Arial,sans-serif;letter-spacing:2px;color:#81324a">${etapa.toUpperCase()}</div>
<h1 style="font:normal 34px/1.15 Georgia,serif;color:#731638;margin:14px 0 0">${titulo}</h1></td></tr>
<tr><td style="padding:24px 7%;font:16px/1.6 Arial,sans-serif;color:#4d3540">
${aviso?'<p style="font-size:13px;color:#842647;margin:0 0 15px">'+aviso+'</p>':''}
<p style="margin:0 0 20px">${intro}</p>
<table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="font:15px Arial,sans-serif;color:#432336">
<tr><td style="border-top:1px solid #efe4e3;padding:14px 0">Folio</td><td align="right" style="border-top:1px solid #efe4e3;padding:14px 0"><strong>${escapeHtml(folio)}</strong></td></tr>
<tr><td style="border-top:1px solid #efe4e3;padding:14px 0;width:35%">${etiqueta}</td><td align="right" style="border-top:1px solid #efe4e3;padding:14px 0;overflow-wrap:anywhere">${escapeHtml(dato)}</td></tr></table>
<div style="text-align:center;padding:16px 0 6px"><a href="${url}" style="display:inline-block;background:#751438;border-radius:30px;padding:14px 30px;text-decoration:none;color:#fff;font:bold 15px Arial,sans-serif">${cta}</a></div></td></tr>
<tr><td align="center" style="padding:18px 20px 26px;border-top:1px solid #f4edeb;color:#735e66;font:14px/1.6 Arial,sans-serif">¿Necesitas ayuda? Responde a este correo.<br><a href="mailto:${origen}" style="color:#751438">${origen}</a></td></tr></table>
</td></tr></table></body></html>`
  return {from:{address:origen,name:'Amanti'},to:[{email_address:{address:a.prueba?origen:a.email.trim()}}],subject,htmlbody,textbody,track_clicks:false,track_opens:false}
}

export async function correoPedido(a:Aviso){
  const key=process.env.AMANTI_ZOHO_API_KEY?.trim()
  if(!key || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim()) || !Number.isFinite(a.total))return {ok:false,code:'config'}
  try{
    const res=await fetch('https://cpaas.zoho.com/v1.1/email',{method:'POST',redirect:'error',
      headers:{'Content-Type':'application/json',Authorization:key.startsWith('Zoho-enczapikey ')?key:'Zoho-enczapikey '+key},
      body:JSON.stringify(mensajePedido(a)),signal:AbortSignal.timeout(6500)})
    const body=await res.json().catch(()=>null)
    const ok=res.ok && !body?.error && (body?.data?.[0]?.code==='EM_104'||!!body?.request_id)
    const code=String(body?.error?.details?.[0]?.code||body?.error?.code||res.status).replace(/[^A-Za-z0-9_]/g,'').slice(0,24)
    if(!ok)console.warn('[correo]',a.tipo,code)
    return {ok,code}
  }catch{ console.warn('[correo]',a.tipo,'sin respuesta');return {ok:false,code:'red'} }
}
