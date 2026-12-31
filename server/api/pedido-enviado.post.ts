// POST /api/pedido-enviado — marca un pedido como ya enviado.
//
// El estado de pago se conserva al registrar o deshacer un envío.
import { defineEventHandler, readBody, createError } from 'h3'
import { supabaseAdmin } from '../utils/supabaseAdmin'
import { correoPedido } from '../utils/correoPedido'

export default defineEventHandler(async (event) => {
  const pin = (process.env.NUXT_PEDIDOS_PIN || '').trim()
  if (!pin) throw createError({ statusCode: 404, message: 'No disponible.' })

  const body = await readBody<{ pin?: string; orderId?: string; guia?: string; deshacer?: boolean }>(event)
  if (String(body?.pin || '') !== pin) throw createError({ statusCode: 401, message: 'PIN incorrecto.' })
  if (!body?.orderId) throw createError({ statusCode: 400, message: 'Falta el pedido.' })

  const admin = supabaseAdmin()
  const guia = (body.guia || '').trim().slice(0, 120) || null
  // Deshacer existe porque marcar de más pasa, y sin esto habría que entrar a
  // la base a corregirlo.
  const update = admin.from('orders').update(
    body.deshacer
      ? { shipped_at: null, tracking: null }
      : { shipped_at: new Date().toISOString(), tracking: guia },
  ).eq('status','paid').eq('id', body.orderId)
  const {data:fila,error}=await (body.deshacer?update.not('shipped_at','is',null):update.is('shipped_at',null)).select('id, total, shipping_address, user_id').maybeSingle()

  if (error) throw createError({ statusCode: 500, message: 'No se pudo actualizar el pedido.' })

  if(!fila)throw createError({statusCode:409,message:'El pedido cambió. Actualiza la lista.'})
  let notificado=false
  if (!body.deshacer) {
    try{
      let email=fila.shipping_address?.email
      if(!email && fila.user_id){
        const {data}=await admin.auth.admin.getUserById(String(fila.user_id))
        email=data?.user?.email
      }
      if(email)notificado=(await correoPedido({tipo:'envio',email,id:String(fila.id),guia,total:Number(fila.total)})).ok
    }catch{console.warn('[pedido-enviado] Aviso pendiente')}
  }
  return {ok:true,notificado}
})
