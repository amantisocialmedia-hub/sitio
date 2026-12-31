import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {readCardAttempt,matchesPaidCart} from '../../utils/cardReturn'
const {db}=vi.hoisted(()=>({db:vi.fn()}))
vi.mock('~/server/utils/supabaseAdmin',()=>({supabaseAdmin:db}))
const attempt={orderId:'10000000-1234-4000-8000-000000000001',paypalOrderId:'TESTONLY0000001',total:440,basket:'original'}
const raw=JSON.stringify(attempt)
const paid={paid:true,total:440}
describe('Regreso desde tarjeta',()=>{
  it('ignora enlaces sin intento activo, consumidos o de otro pedido',()=>{
    expect(readCardAttempt(raw,attempt.orderId)).toEqual(attempt)
    for(const bad of [null,'{','{}'])expect(readCardAttempt(bad,attempt.orderId)).toBeNull()
    expect(readCardAttempt(raw,'otro')).toBeNull()
    expect(readCardAttempt(raw,[attempt.orderId])).toBeNull()
  })
  it('solo limpia una cesta idéntica con importe confirmado',()=>{
    expect(matchesPaidCart(attempt,paid,'original')).toBe(true)
    expect(matchesPaidCart(attempt,paid,'otro')).toBe(false)
    expect(matchesPaidCart(attempt,{...paid,paid:false},'original')).toBe(false)
    expect(matchesPaidCart(attempt,{...paid,total:460},'original')).toBe(false)
    expect(matchesPaidCart({...attempt,basket:''},paid,'')).toBe(false)
  })
})
describe('Consulta de recibo sin escritura',()=>{
  let handler:any,row:any
  beforeEach(async()=>{
    vi.stubGlobal('setHeader',vi.fn())
    vi.stubGlobal('readBody',(e:any)=>e)
    vi.stubGlobal('defineEventHandler',(f:any)=>f)
    vi.stubGlobal('createError',(data:any)=>Object.assign(new Error(),data))
    handler=(await import('~/server/api/card-receipt.post')).default
    row={id:attempt.orderId,paypal_order_id:attempt.paypalOrderId,payment_method:'paypal',status:'paid',total:'440.00'}
    db.mockReturnValue({from(table:string){
      expect(table).toBe('orders')
      let match=true
      return {select(cols:string){expect(cols).toBe('total');return this},
        eq(k:string,v:string){match=match && row[k]===v;return this},
        maybeSingle(){return {data:match?row:null,error:null}}}
    }})
  })
  afterEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks()})
  it('no devuelve datos del cliente',async()=>expect(await handler(attempt)).toEqual(paid))
  it('descarta estados y métodos incorrectos',async()=>{
    for(const status of ['pending','refunded','cancelled']){
      row.status=status
      expect(await handler(attempt)).toEqual({paid:false,total:null})
    }
    row.status='paid'
    row.payment_method='spei'
    expect((await handler(attempt)).paid).toBe(false)
  })
  it('requiere ambos identificadores del mismo pedido',async()=>{
    expect((await handler({...attempt,paypalOrderId:'OTHER000001'})).paid).toBe(false)
    expect((await handler({...attempt,orderId:attempt.orderId.replace(/^1/,'2')})).paid).toBe(false)
    await expect(handler({orderId:attempt.orderId})).rejects.toMatchObject({statusCode:400})
  })
})
