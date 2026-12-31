import {describe,it,expect} from 'vitest'
import {pendingReference,readPending,sameBasket} from '../../utils/speiSession'
const data={id:'12345678-abcd-4000-8888-abcdef012345',concept:'AM12345678ABCD',total:440,clabe:'omit',holder:'omit',bank:'omit',email:'omit'}
const hash='a'.repeat(64)
const ref=pendingReference(data,hash)
describe('Aviso de una transferencia tras recargar',()=>{
  it('recupera solo referencia, importe e identificadores',()=>{
    expect(readPending(JSON.stringify(ref))).toEqual({id:data.id,concept:data.concept,total:440,basket:hash})
    expect(JSON.stringify(ref)).not.toContain('omit')
  })
  it('ignora registros incompletos o incoherentes',()=>{
    for(const raw of [null,'{','{}',...[{id:'123'},{total:-1},{concept:'otra'},{basket:'otro'}].map(v=>JSON.stringify({...ref,...v}))])expect(readPending(raw)).toBeNull()
  })
  it('conserva otro carrito incluso si cuesta lo mismo',()=>{
    expect(sameBasket(ref,hash,440)).toBe(true)
    expect(sameBasket(ref,'b'.repeat(64),440)).toBe(false)
    expect(sameBasket(ref,hash,600)).toBe(false)
    expect(sameBasket({...ref,basket:''},'',440)).toBe(false)
  })
})
