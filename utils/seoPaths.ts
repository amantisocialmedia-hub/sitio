export const categoryPath = (slug: string) => '/tienda?cat=' + encodeURIComponent(slug)

export function populatedCategories(categories: { slug: string }[], products: { category: string }[]) {
  const used = new Set(products.map(p => p.category))
  return categories.map(c => c.slug).filter(slug => used.has(slug))
}
