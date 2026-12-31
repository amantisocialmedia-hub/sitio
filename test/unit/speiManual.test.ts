import { describe,it,expect,vi,beforeEach,afterEach } from 'vitest'
const {notify,db}=vi.hoisted(()=>({notify:vi.fn(),db:vi.fn()}))
vi.mock('~/server/utils/supabaseAdmin',()=>({supabaseAdmin:db}))
vi.mock('~/server/utils/pagoConfirmado',()=>({avisarCompraConfirmada:notify}))
const id='10000000-1234-4000-8000-000000000001'
const body={id,concept:'AM100000001234',amount:615}
let row:any,confirm:any,report:any
beforeEach(async()=>{
  vi.stubEnv('NUXT_PEDIDOS_PIN','fake-test')
  vi.stubGlobal('getHeader',(e:any)=>e.pin)
  vi.stubGlobal('readBody',(e:any)=>e.body)
  vi.stubGlobal('defineEventHandler',(fn:any)=>fn)
  vi.stubGlobal('createError',(data:any)=>Object.assign(new Error(),data))
  confirm=(await import('~/server/api/spei-confirmar.post')).default
  report=(await import('~/server/api/spei-aviso.post')).default
  row={id,total:615,shipping_address:{city:'Morelia'},payment_method:'spei',status:'pending',shipped_at:null}
  db.mockReturnValue({from(table:string){
    let changes={},filters:any={}
    return {count:table==='order_items'?1:0,select(){return this},update(v:any){changes=v;return this},
      eq(k:string,v:any){filters[k]=v;return this},is(k:string,v:any){return this.eq(k,v)},
      maybeSingle(){return {data:Object.keys(filters).every(k=>(k==='shipping_address->>spei_concept' ? row.shipping_address.spei_concept ?? null : row[k])===filters[k])?Object.assign(row,changes):null}}
    }
  }})
})
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.clearAllMocks()})
describe('Verificación manual SPEI',()=>{
  it('el aviso conserva el domicilio y no acredita',async()=>{
    await report({body:{id}})
    expect(row.shipping_address.city).toBe('Morelia')
    expect(row.shipping_address.spei_notice).toBeTruthy()
    expect(row.status).toBe('pending')
    expect(notify).not.toHaveBeenCalled()
  })
  it('exige acceso al panel',async()=>{
    await expect(confirm({body})).rejects.toMatchObject({statusCode:401})
    expect(row.status).toBe('pending')
  })
  it.each([{total:700},{payment_method:'paypal'},{status:'refunded'},{shipped_at:'ayer'}])('no confirma %o',async patch=>{
    Object.assign(row,patch)
    await expect(confirm({body,pin:'fake-test'})).rejects.toMatchObject({statusCode:409})
    expect(notify).not.toHaveBeenCalled()
  })
  it('exige el concepto guardado si el pedido usa cinco cifras',async()=>{
    row.shipping_address.spei_concept='12345'
    for(const concept of [body.concept,'12346']){
      await expect(confirm({body:{...body,concept},pin:'fake-test'})).rejects.toMatchObject({statusCode:409})
    }
    expect(row.status).toBe('pending')
    await confirm({body:{...body,concept:'12345'},pin:'fake-test'})
    expect(row.status).toBe('paid')
    expect(notify).toHaveBeenCalledTimes(1)
  })
  it('solo se confirma una vez',async()=>{
    await confirm({body,pin:'fake-test'})
    expect(row.status).toBe('paid')
    await expect(confirm({body,pin:'fake-test'})).rejects.toMatchObject({statusCode:409})
    expect(notify).toHaveBeenCalledTimes(1)
  })
})