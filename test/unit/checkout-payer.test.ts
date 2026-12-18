import { describe, it, expect } from 'vitest'
import { correoValido } from '~/server/utils/envio'

function resolverComprador(
  emailSesion: string | null,
  body: { envio?: { email?: string; recipient?: string }; payer?: { email?: string; name?: string; surname?: string } },
) {
  const email = emailSesion || correoValido(body?.envio?.email) || correoValido(body?.payer?.email) || null
  if (!email) return undefined
  const nombre = String(body?.payer?.name || body?.envio?.recipient || '').trim().split(/\s+/)[0] || ''
  const apellido = String(body?.payer?.surname || '').trim()
  return { email, ...(nombre ? { name: nombre } : {}), ...(apellido ? { surname: apellido } : {}) }
}

describe('datos del comprador al pagar', () => {
  it('usa el correo de la sesión cuando el cliente entró con cuenta', () => {
    expect(resolverComprador('cliente@ejemplo.mx', {})).toEqual({ email: 'cliente@ejemplo.mx' })
  })

  it('la sesión gana sobre lo que mande el navegador', () => {


    const r = resolverComprador('real@ejemplo.mx', { envio: { email: 'otro@ejemplo.mx' } })
    expect(r?.email).toBe('real@ejemplo.mx')
  })

  it('en compra de invitado usa el correo del formulario de envío', () => {


    const r = resolverComprador(null, { envio: { email: 'invitado@ejemplo.mx' } })
    expect(r?.email).toBe('invitado@ejemplo.mx')
  })

  it('limpia espacios y mayúsculas del correo', () => {

    expect(resolverComprador(null, { envio: { email: '  X@Y.mx  ' } })?.email).toBe('x@y.mx')
  })

  it('un correo mal escrito cuenta como no tener correo', () => {


    expect(resolverComprador(null, { envio: { email: 'nancy@amanti' } })).toBeUndefined()
    expect(resolverComprador(null, { envio: { email: 'sin arroba .mx' } })).toBeUndefined()
  })

  it('sin ningún correo devuelve undefined, no un objeto vacío', () => {

    expect(resolverComprador(null, {})).toBeUndefined()
    expect(resolverComprador(null, { payer: {} })).toBeUndefined()
    expect(resolverComprador(null, { envio: { email: '   ' } })).toBeUndefined()
  })

  it('toma el nombre de quien recibe como nombre del pagador', () => {



    const r = resolverComprador(null, { envio: { email: 'a@b.mx', recipient: 'Nancy Pérez Ortiz' } })
    expect(r).toEqual({ email: 'a@b.mx', name: 'Nancy' })
  })

  it('incluye nombre y apellido solo cuando vienen', () => {
    expect(resolverComprador(null, { payer: { email: 'a@b.mx', name: 'Ana' } }))
      .toEqual({ email: 'a@b.mx', name: 'Ana' })

    expect(resolverComprador(null, { payer: { email: 'a@b.mx', name: '', surname: '' } }))
      .toEqual({ email: 'a@b.mx' })
  })
})
