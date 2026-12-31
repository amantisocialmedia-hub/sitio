import {describe,it,expect} from 'vitest'
import {addressOnly,suggestDestination} from '../../utils/deliveryHint'
const saved={line1:'Av. Camelinas #125',city:'Ciudad',colonia:'Zona',state:'Estado',postal_code:'01234',line2:'2A',phone:'omit',email:'omit'}
describe('Dirección guardada',()=>{
  it('recupera datos faltantes incluso con la calle completa',()=>{
    expect(suggestDestination(saved,{...saved,line1:'camelinas 125'})).toBe(true)
    expect(suggestDestination(saved,{...saved,postal_code:''})).toBe(true)
    expect(suggestDestination(saved,saved)).toBe(false)
    expect(suggestDestination(saved,{...saved,line1:'Otra calle'})).toBe(false)
  })
  it('conserva el cero inicial sin reemplazar datos de contacto',()=>{
    expect(addressOnly(saved).postal_code).toBe('01234')
    expect(JSON.stringify(addressOnly(saved))).not.toContain('omit')
  })
  it('no ofrece códigos incompletos ni recorta dígitos',()=>{
    for(const postal_code of ['012345','1234','A1234'])expect(suggestDestination({...saved,postal_code},{...saved,line1:''})).toBe(false)
  })
})
