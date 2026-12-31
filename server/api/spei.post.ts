import { defineEventHandler, readBody, createError, setResponseHeader } from 'h3'
import { createPendingOrder } from '../utils/orders'
import { normalizarEnvio } from '../utils/envio'
import { datosDelComprador } from '../utils/comprador'
import type { InCartItem } from '../utils/orderItems'

export default defineEventHandler(async event => {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const body = await readBody(event)
  const items: InCartItem[] = body?.items
  if (!Array.isArray(items) || !items.length) throw createError({ statusCode: 400, message: 'El carrito está vacío.' })
  const shipping = normalizarEnvio(body.envio)
  const buyer = await datosDelComprador(event, body)
  if (!shipping?.recipient || !shipping.phone || !shipping.city || !shipping.state ||
      !/^\d{5}$/.test(shipping.postal_code || '') || !buyer?.email) {
    throw createError({ statusCode: 400, message: 'Completa el correo y los datos de envío.' })
  }
  shipping.email = buyer.email
  let account
  try { account = JSON.parse(process.env.AMANTI_SPEI_MX || '{}') } catch { account = {} }
  const { bank, holder, clabe } = account || {}
  if (!bank || !holder || typeof clabe !== 'string' || !/^\d{18}$/.test(clabe) ||
      [...clabe].reduce((s, digit, i) => s + Number(digit) * [3,7,1][i % 3], 0) % 10 !== 0) {
    throw createError({ statusCode: 503, message: 'SPEI no está disponible. Elige tarjeta o WhatsApp.' })
  }
  const order = await createPendingOrder(event, items, 'spei', body.gift, body.coupon, shipping)
  return { id:order.id, bank, holder, clabe, total: Number(order.total), concept: 'AM' + order.id.replace(/-/g, '').slice(0,12).toUpperCase() }
})
