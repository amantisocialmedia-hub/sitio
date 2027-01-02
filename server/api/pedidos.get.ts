// GET /api/pedidos?pin=XXXX — pedidos pagados, para surtir.
//
// Para que Nancy vea qué mandar y a dónde. Antes del 27-ago-2026 no había forma:
// los pedidos vivían solo en la base y nadie del equipo la abre.
//
// SEGURIDAD: esto expone nombre, teléfono y domicilio de clientes. Va detrás de
// un PIN compartido (NUXT_PEDIDOS_PIN), que es lo mínimo razonable para algo que
// usa una persona desde su teléfono. No es autenticación de verdad:
//   - Si el PIN se filtra, se cambia la variable en Vercel y listo.
//   - Cuando haya más gente surtiendo, esto debe pasar a cuentas con rol.
// Sin PIN configurado el endpoint queda APAGADO (404), no abierto: un descuido
// de configuración no puede terminar publicando domicilios.
import { defineEventHandler, getHeader, setResponseHeader, createError } from 'h3'
import { supabaseAdmin } from '../utils/supabaseAdmin'
import { campaignLabel } from '../../utils/orderCampaign'

export default defineEventHandler(async (event) => {
  const pin = (process.env.NUXT_PEDIDOS_PIN || '').trim()
  if (!pin) throw createError({ statusCode: 404, message: 'No disponible.' })

  setResponseHeader(event,'Cache-Control','private, no-store')
  if (getHeader(event,'x-pedidos-pin') !== pin) {
    throw createError({ statusCode: 401, message: 'PIN incorrecto.' })
  }

  const admin = supabaseAdmin()

  const { data: pedidos, error } = await admin
    .from('orders')
    .select('id, payment_method, status, total, currency, shipping_address, gift, coupon_code, discount_amount, mp_payment_id, created_at, shipped_at, tracking')
    .eq('status','paid')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) throw createError({ statusCode: 500, message: 'No se pudieron leer los pedidos.' })

  const {data: transfers,error:problem}=await admin.from('orders').select('id,total,created_at,shipping_address,status').eq('payment_method','spei').eq('status','pending').order('created_at',{ascending:false}).limit(200)
  if(problem)throw createError({statusCode:500})
  const ids = (pedidos || []).map((p: any) => p.id)
  const sources = new Map<string,string>()
  if (ids.length) {
    try {
      const {data} = await admin.from('order_campaigns').select('order_id,code')
        .in('order_id',ids).abortSignal(AbortSignal.timeout(1200))
      for (const row of data || []) sources.set(row.order_id,campaignLabel(row.code))
    } catch { /* El panel debe funcionar sin estadísticas. */ }
  }
  const porPedido: Record<string, any[]> = {}
  if (ids.length) {
    const { data: items } = await admin
      .from('order_items')
      .select('order_id, product_name, product_slug, quantity, unit_price, line_total')
      .in('order_id', ids)
    for (const it of items || []) {
      ;(porPedido[it.order_id] ??= []).push(it)
    }
  }

  return {
    transfers:transfers||[],
    pedidos: (pedidos || []).map((p: any) => ({
      ...p,
      campaign: sources.get(p.id) || '',
      items: porPedido[p.id] || [],
      // Un pedido sin dirección NO se puede surtir. Se marca explícito para que
      // salte a la vista en vez de descubrirse al momento de empacar.
      sinDireccion: !p.shipping_address?.line1,
    })),
  }
})
