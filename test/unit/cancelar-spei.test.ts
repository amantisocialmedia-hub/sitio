import { describe,it,expect,vi,afterEach } from 'vitest'
const db=vi.hoisted(()=>({from:vi.fn()}))
vi.mock('../../server/utils/supabaseAdmin',()=>({supabaseAdmin:()=>db}))
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs()})
const id='01234567-89ab-4cde-8789-123456789abc'
async function cancel({staff=false,notice='',race='',email='a@example.com',status='pending',method='spei'}={}){
  vi.stubGlobal('defineEventHandler',(fn:any)=>fn)
  vi.stubGlobal('createError',(e:any)=>e)
  vi.stubGlobal('setHeader',vi.fn())
  vi.stubEnv('NUXT_PEDIDOS_PIN','mock')
  vi.stubGlobal('getHeader',()=>staff?'mock':undefined)
  vi.stubGlobal('readBody',async()=>({id,email,notice}))
  const row:Record<string,unknown>={id,status,payment_method:method,shipped_at:null,'shipping_address->>spei_notice':notice||null}
  db.from.mockImplementation(()=>{
    let write=false
    const filters:Record<string,unknown>={}
    const q:any={
      select:()=>q,
      update:()=>{write=true;return q},
      eq:(k:string,x:unknown)=>{filters[k]=x;return q},
      maybeSingle:async()=>{
        if(write&&race==='paid')row.status='paid'
        if(write&&race==='reported')row['shipping_address->>spei_notice']='new'
        const match=Object.entries(filters).every(([k,x])=>row[k]===x)
        return {data:match?{id,shipping_address:{email:'a@example.com',spei_notice:notice||null}}:null}
      }
    }
    q.is=q.eq
    return q
  })
  const handler=(await import('../../server/api/spei-cancelar.post')).default
  return handler({} as any)
}
describe('Cancelar SPEI',()=>{
  it('cliente pendiente',async()=>expect(await cancel()).toEqual({ok:true}))
  it('revisión manual por personal',async()=>expect(await cancel({staff:true,notice:'old'})).toEqual({ok:true}))
  it.each([{race:'paid'},{race:'reported'},{email:'other@example.com'},{notice:'old'},{status:'paid'},{method:'paypal'}])('rechaza %o',async opts=>{
    await expect(cancel(opts)).rejects.toMatchObject({statusCode:409})
  })
})
