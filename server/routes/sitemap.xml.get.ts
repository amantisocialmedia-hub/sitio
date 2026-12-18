import { defineEventHandler, setHeader } from 'h3'
import { categories, products } from '../../data/products.json'
import { articles } from '../../data/articles.json'
import { categoryPath, populatedCategories } from '../../utils/seoPaths'

const paths = new Set([
  '/', '/tienda', '/blog', '/nosotros', '/faq', '/contacto',
  '/envios', '/pagos', '/terminos', '/privacidad', '/garantias',
  ...populatedCategories(categories, products).map(categoryPath),
  ...products.map(p => '/tienda/' + encodeURIComponent(p.slug)),
  ...articles.map(a => '/blog/' + encodeURIComponent(a.slug)),
])

export default defineEventHandler((event) => {
  const base = useRuntimeConfig(event).public.siteUrl.replace(/\/$/, '')
  const urls = Array.from(paths, path => {
    const loc = new URL(path, base).href.replace(/&/g, '&amp;')
    return '  <url><loc>' + loc + '</loc></url>'
  })
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join('\n')
})
