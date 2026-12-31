import {it,expect,vi,afterEach} from 'vitest'
import {mensajePedido,correoPedido} from '../../server/utils/correoPedido'
const base={tipo:'compra' as const,email:'destino@example.org',id:'12345678-abcd-4000-8000-123456789abc',total:397}
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs()})
it('compra discreta',()=>{
  const m=mensajePedido({...base,guia:'privado'})
  expect(m.htmlbody).toContain('AM12345678ABCD')
  expect(m.htmlbody).toContain('397.00 MXN')
  expect(m.to[0].email_address.address).toBe(base.email)
  expect(m.htmlbody).not.toMatch(/privado|destino@|<img|\?folio=/)
})
it('guía segura sin importe',()=>{
  const m=mensajePedido({...base,tipo:'envio',guia:'<img src=x>'})
  expect(m.htmlbody).toContain('&lt;img')
  expect(m.htmlbody).not.toMatch(/<img|397.00/)
})
it('destino de prueba fijo',()=>{
  const m=mensajePedido({...base,prueba:true})
  expect(m.to).toEqual([{email_address:{address:'contacto@amanti.mx'}}])
  expect(m.subject).toContain('PRUEBA')
})
it('solo cuenta aceptación de Zoho y no reintenta un fallo ambiguo',async()=>{
  vi.stubEnv('AMANTI_ZOHO_API_KEY','mock')
  const send=vi.fn().mockResolvedValueOnce(Response.json({data:[{code:'EM_104'}]})).mockRejectedValueOnce(Error())
  vi.stubGlobal('fetch',send)
  expect((await correoPedido(base)).ok).toBe(true)
  expect((await correoPedido(base)).ok).toBe(false)
  expect(send).toHaveBeenCalledTimes(2)
})
