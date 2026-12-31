import { supabaseAdmin } from '../utils/supabaseAdmin'
import { rangoReferencia, estadoPublico } from '../utils/seguimiento'

export default defineEventHandler(async event=>{
  setHeader(event,'Cache-Control','private, no-store')
  const body=await readBody(event)
  const range=rangoReferencia(body?.folio)
  const email=typeof body?.email==='string'?body.email.trim().toLowerCase():''
  if(!range||!email.includes('@')||email.length>254)throw createError({statusCode:400})
  const {data,error}=await supabaseAdmin().from('orders')
    .select('status,shipped_at,tracking,shipping_address')
    .gte('id',range[0]).lte('id',range[1]).limit(2)
  if(error) throw createError({statusCode:503})
  if(data?.length!==1 || data[0].shipping_address?.email?.trim().toLowerCase()!==email)
    throw createError({statusCode:404})
  return estadoPublico(data[0])
})
