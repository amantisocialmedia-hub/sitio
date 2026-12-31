import { describe, it, expect } from 'vitest'
import { busquedaAlternativa, coincideBusqueda, normalizar, textoBuscable } from '~/utils/buscar'
import productsData from '~/data/products.json'

// Estas pruebas existen por una venta que se perdió y que nadie vio perderse.
//
// El 1-sep-2026 un cliente le preguntó a Nancy por WhatsApp si había lubricantes
// de chocolate y de coco. Ella buscó en el sitio —queda la sesión grabada,
// `/tienda?q=Lubricante+coco`—, el buscador devolvió CERO, y ella reportó que no
// estaban. Sí estaban: Lubricantes Sunny viene en 12 sabores y uno es coco.
//
// La causa era que el filtro hacía UN includes() de la frase completa. «coco»
// funcionaba; «Lubricante coco» no, porque esa frase exacta no aparece junta en
// ninguna ficha.

const productos = (productsData as any).products as any[]
const buscar = (q: string) => productos.filter((p) => coincideBusqueda(p, q))
const nombres = (q: string) => buscar(q).map((p) => p.name)

describe('coincideBusqueda — la regresión que costó la venta', () => {
  it('«Lubricante coco» encuentra Lubricantes Sunny', () => {
    expect(nombres('Lubricante coco')).toContain('Lubricantes Sunny')
  })

  it('la búsqueda exacta que hizo Nancy no puede volver a dar cero', () => {
    expect(buscar('Lubricante coco').length).toBeGreaterThan(0)
  })

  it('otras frases que un cliente escribiría tampoco dan cero', () => {
    for (const q of ['lubricante de sabor', 'lubricantes con sabor', 'sabor cereza']) {
      expect(buscar(q).length, `«${q}» no devolvió nada`).toBeGreaterThan(0)
    }
  })
})

describe('coincideBusqueda — cómo compara', () => {
  it('pide TODAS las palabras, no cualquiera', () => {
    // «coco» solo está en Lubricantes Sunny. Sumarle una palabra que ese
    // producto no tiene debe dejar la lista vacía, no ampliarla.
    expect(buscar('coco arnes').length).toBe(0)
  })

  it('no le importa el orden de las palabras', () => {
    expect(nombres('coco lubricante')).toEqual(nombres('lubricante coco'))
  })

  it('ignora acentos en los dos lados', () => {
    expect(normalizar('Piña Colada')).toBe('pina colada')
    const ejemplo={name:'Antojo Piña Colada'}
    expect(coincideBusqueda(ejemplo,'pina colada')).toBe(true)
    expect(coincideBusqueda(ejemplo,'piña colada')).toBe(true)
    expect(nombres('locion masaje')).toContain('Lociones para Masaje Sunny')
  })

  it('ignora espacios de sobra', () => {
    expect(nombres('  lubricante   coco  ')).toContain('Lubricantes Sunny')
  })

  // Consulta vacía = sin filtro. Si devolviera cero, la tienda se vería vacía
  // al borrar el texto del buscador.
  it('consulta vacía o de puros espacios coincide con todo', () => {
    expect(coincideBusqueda(productos[0], '')).toBe(true)
    expect(coincideBusqueda(productos[0], '   ')).toBe(true)
  })
})

describe('textoBuscable — mira todos los campos', () => {
  // El buscador del encabezado NO miraba la descripción, y ahí viven los
  // sabores. Por eso «coco» tampoco funcionaba en el desplegable del celular,
  // que es el que más se usa.
  it('incluye la descripción, que es donde viven los sabores', () => {
    const sunny = productos.find((p) => p.slug === 'lubricantes-sunny')
    expect(textoBuscable(sunny)).toContain('coco')
  })

  it('incluye la categoría', () => {
    const sunny = productos.find((p) => p.slug === 'lubricantes-sunny')
    expect(textoBuscable(sunny)).toContain('lubricantes')
  })
})

describe('Búsqueda por código de producto', () => {
  it('encuentra el mismo artículo por UPC, EAN y código separado', () => {
    const p = { sku: '716770050205' }
    for (const q of ['716770050205', '0716770050205', '7 16770 05020 5', '716770-050205']) {
      expect(coincideBusqueda(p, q)).toBe(true)
    }
    expect(coincideBusqueda(p, '716770050206')).toBe(false)
  })

  it('lee códigos de fichas anteriores y admite combinar marca y código', () => {
    expect(coincideBusqueda({ brand: 'Pipedream', features: ['EAN-13: 0603912770339'] }, 'pipedream 603912770339')).toBe(true)
  })

  it('encuentra cada producto del catálogo que tenga SKU', () => {
    for (const p of productos.filter(p => p.sku)) expect(buscar(p.sku)).toContain(p)
  })
})

describe('sabores de lubricante', () => {
  it('distingue el color chocolate de un lubricante de chocolate', () => {
    expect(buscar('lubricante chocolate').length).toBe(0)
  })
})

describe('Sugerencias cuando no hay coincidencias',()=>{
  it('distingue el producto exacto de búsquedas alternativas',()=>{
    expect(coincideBusqueda({name:'Gel sabor cereza'},'gel sabor cereza')).toBe(true)
    const ejemplo={name:'Beso de Cereza',subtitle:'Con sabor'}
    expect(coincideBusqueda(ejemplo,'gel sabor cereza')).toBe(false)
    expect(busquedaAlternativa([ejemplo],'gel sabor cereza')).toBe('sabor cereza')
  })
  it('no recomienda agotados ni cambia un código o sabor ausente',()=>{
    expect(busquedaAlternativa([{name:'Beso de cereza',agotado:true}],'gel cereza')).toBe('')
    expect(busquedaAlternativa([{name:'Gel suave'}],'suave 123456789')).toBe('')
    expect(busquedaAlternativa([{name:'Gel suave'}],'piña colada')).toBe('')
  })
})