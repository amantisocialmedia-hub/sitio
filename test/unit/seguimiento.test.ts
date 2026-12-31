import {it,expect} from 'vitest'
import {rangoReferencia,estadoPublico} from '../../server/utils/seguimiento'
it('acepta folio o UUID exacto y rechaza prefijos cortos',()=>{
  const id='12345678-9abc-4321-8abc-123456789abc'
  expect(rangoReferencia(id)).toEqual([id,id])
  expect(rangoReferencia('AM123456789ABC')).toEqual(['12345678-9abc-0000-0000-000000000000','12345678-9abc-ffff-ffff-ffffffffffff'])
  for(const v of [null,'12345678','AM123456789AB*',{},''])expect(rangoReferencia(v)).toBeNull()
})
it('solo expone guía de pedidos pagados y enviados',()=>{
  const row={status:'paid',shipped_at:'2026-12-30',tracking:'MX1',shipping_address:{spei_notice:'hoy',email:'oculto'}}
  expect(estadoPublico(row)).toEqual({estado:'Enviado',salida:'2026-12-30',guia:'MX1'})
  expect(estadoPublico({...row,status:'pending'}).estado).toBe('Transferencia en revisión')
  expect(estadoPublico({...row,status:'cancelled'})).toEqual({estado:'Cancelado',salida:null,guia:null})
  expect(estadoPublico({...row,shipped_at:null}).guia).toBeNull()
})
