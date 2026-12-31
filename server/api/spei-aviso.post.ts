import { supabaseAdmin } from '../utils/supabaseAdmin'
export default defineEventHandler(async event=>{
  const {id}=await readBody(event) || {}
  if(typeof id!=='string'|| !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) throw createError({statusCode:400})
  const db=supabaseAdmin()
  const {data}=await db.from('orders').select('shipping_address').eq('id',id).eq('status','pending').eq('payment_method','spei').maybeSingle()
  if(!data?.shipping_address) throw createError({statusCode:409})
  const {data:row,error}=await db.from('orders').update({shipping_address:{...data.shipping_address,spei_notice:data.shipping_address.spei_notice || new Date().toISOString()}})
    .eq('id',id).eq('status','pending').eq('payment_method','spei').select('id').maybeSingle()
  if(error||!row)throw createError({statusCode:409})
  return {ok:true}
})