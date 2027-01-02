import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it, expect } from 'vitest'
import { useProducts } from '~/composables/useProducts'
import { studioGallery } from '~/utils/studioGallery'
import { resolveItems } from '../../server/utils/orderItems'

const { getBySlug } = useProducts()
const { products } = JSON.parse(readFileSync(resolve('data/products.json'), 'utf8'))

describe('Fotos de las fichas de Amanti', () => {
  it('prepara las 30 galerías sin tocar las fotos de portada', () => {
    const original = JSON.stringify(products)
    let total = 0
    for (const p of products) {
      const shots = studioGallery(p)
      if (!shots) continue
      total++
      expect(shots.length).toBeGreaterThan(1)
      for (const photo of shots) {
        expect(existsSync(resolve('public' + photo.src)), photo.src).toBe(true)
        const [x, y, r, b] = photo.frame
        expect(x >= 0 && y >= 0 && r > x && b > y && r <= photo.width && b <= photo.height).toBe(true)
      }
    }
    expect(total).toBe(30)
    expect(JSON.stringify(products)).toEqual(original)
  })
  it('respeta los demás productos y descarta encuadres sin su foto original', () => {
    expect(studioGallery(getBySlug('ovo-s2'))).toBeUndefined()
    expect(studioGallery({ sku: '716770002433', images: ['/otra.jpg'] })).toBeUndefined()
    expect(studioGallery()).toBeUndefined()
  })
  it.each([['classic-probe-716770002433',315],['teardrop-716770064714',387]] as const)(
    'coinciden el catálogo y el pedido para %s', (slug, price) => {
      const p = getBySlug(slug)!
      expect(p.price).toBe(price)
      expect(resolveItems([{ ...p, quantity: 1, price: 1 }])[0].unitPrice).toBe(price)
      expect(studioGallery(p)?.[1].src).toBe(p.images?.[0])
    })
})
