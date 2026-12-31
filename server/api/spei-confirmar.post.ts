import { supabaseAdmin } from '../utils/supabaseAdmin'
import { avisarCompraConfirmada } from '../utils/pagoConfirmado'
export default defineEventHandler(async event=>{
  const pin=process.env.NUXT_PEDIDOS_PIN?.trim()
  if(!pin || getHeader(event,'x-pedidos-pin')!==pin)throw createError({statusCode:401})
  const {id,amount,concept}=await readBody(event)||{}
  const short=typeof concept==='string' && /^[1-9]\d{4}$/.test(concept)
  if(typeof id!=='string'|| !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)||(!short && concept!=='AM'+id.replace(/-/g,'').slice(0,12).toUpperCase())||!Number.isFinite(amount)||amount<=0)throw createError({statusCode:400})
  const db=supabaseAdmin()
  const {count}=await db.from('order_items').select('id',{count:'exact',head:true}).eq('order_id',id)
  if(!count)throw createError({statusCode:409})
  const update=db.from('orders').update({status:'paid'}).eq('id',id).eq('total',amount).eq('status','pending').eq('payment_method','spei').is('shipped_at',null)
  const field='shipping_address->>spei_concept'
  const {data,error}=await (short?update.eq(field,concept):update.is(field,null)).select('id').maybeSingle()
  if(!data || error)throw createError({statusCode:409})
  const notificado=await avisarCompraConfirmada(id,'[spei]')
  return {ok:true,notificado}
})
