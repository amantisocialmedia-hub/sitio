import { correoPedido } from '../utils/correoPedido'
export default defineEventHandler(async event=>{
  const pin=process.env.NUXT_PEDIDOS_PIN?.trim()
  if(!pin||getHeader(event,'x-pedidos-pin')!==pin)throw createError({statusCode:401})
  const {tipo}=await readBody(event)||{}
  if(tipo!=='compra'&&tipo!=='envio')throw createError({statusCode:400})
  return correoPedido({tipo,prueba:true,id:'00000000-0000-0000-0000-000000000000',email:'contacto@amanti.mx',total:397,guia:'DEMO · Sin envío real'})
})