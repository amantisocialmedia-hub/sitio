import { supabaseAdmin } from '../utils/supabaseAdmin'

// Read-only receipt check. Never capture, send notifications or expose checkout details.
export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  const {orderId,paypalOrderId}=await readBody(event) || {}
  if(typeof orderId!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(orderId)
    ||typeof paypalOrderId!=='string'||!/^[A-Za-z0-9_-]{8,64}$/.test(paypalOrderId)){
    throw createError({statusCode:400})
  }
  const {data,error}=await supabaseAdmin().from('orders').select('total')
    .eq('id',orderId).eq('paypal_order_id',paypalOrderId)
    .eq('payment_method','paypal').eq('status','paid').maybeSingle()
  if(error)throw createError({statusCode:503})
  return {paid:!!data, total:data?Number(data.total):null}
})
