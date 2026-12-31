import { supabaseAdmin } from '../utils/supabaseAdmin'

export default defineEventHandler(async event=>{
  setHeader(event,'Cache-Control','private, no-store')
  const {id,notice,email}=await readBody(event)||{}
  if(typeof id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))throw createError({statusCode:400})
  const pin=getHeader(event,'x-pedidos-pin')
  const admin=!!pin && pin===process.env.NUXT_PEDIDOS_PIN?.trim()
  if(pin&&!admin)throw createError({statusCode:401})
  const db=supabaseAdmin()
  const {data:order,error}=await db.from('orders').select('shipping_address').eq('id',id)
    .eq('payment_method','spei').eq('status','pending').is('shipped_at',null).maybeSingle()
  if(error)throw createError({statusCode:503})
  const address=order?.shipping_address
  if(!address || (!admin && (address.spei_notice || typeof email!=='string'||!email.trim()||
    address.email?.trim().toLowerCase()!==email.trim().toLowerCase())) ||
    (admin && (address.spei_notice||null)!==(notice||null))) throw createError({statusCode:409})
  // A deposit or notice received after the panel loaded must win over a stale cancellation.
  let q=db.from('orders').update({status:'cancelled'}).eq('id',id).eq('payment_method','spei')
    .eq('status','pending').is('shipped_at',null)
  q=address.spei_notice?q.eq('shipping_address->>spei_notice',address.spei_notice):q.is('shipping_address->>spei_notice',null)
  const {data,error:failed}=await q.select('id').maybeSingle()
  if(failed||!data)throw createError({statusCode:409})
  return {ok:true}
})
