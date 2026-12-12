import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/getPayloadClient'
import { withoutPageDetails } from '@/content/productDetails'

// The public catalog, deliveries gallery and sitemap are read by every
// visitor and crawler. These pages have to stay dynamic (search params / DB
// not reachable at build time), so without this each request re-ran the full
// Payload queries. Caching the query results keeps the freshness the other
// public pages already have (60s) without paying for the queries every hit.

export function getCatalogData(q: string) {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const [categoriesRes, materialsRes] = await Promise.all([
        payload.find({ collection: 'categories', sort: 'order', limit: 100, depth: 2 }),
        payload.find({
          collection: 'products',
          limit: 500,
          depth: 2,
          ...(q ? { where: { name: { contains: q } } } : {}),
        }),
      ])
      // The catalog is handed to the browser whole, so leave out the details only a product's own page uses.
      return { categories: categoriesRes.docs as any[], products: (materialsRes.docs as any[]).map(withoutPageDetails) }
    },
    ['public-catalog', q],
    { revalidate: 60 },
  )()
}

export function getPublicDeliveries() {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const { docs } = await payload.find({
        collection: 'deliveries',
        where: { visible: { equals: true } },
        sort: '-deliveryDate',
        limit: 100,
        depth: 2,
      })
      return docs as any[]
    },
    ['public-deliveries'],
    { revalidate: 60 },
  )()
}

// The categories that have at least one product. A product belongs to the category
// it is linked to (`categoryRef`); only a product with no link falls back to the
// old `category` text. The category page files products the same way, so this list,
// the sitemap and the page always agree -- and an empty category (which would
// otherwise be an indexable "No products" page) is left out everywhere.
function withProducts(categories: any[], products: any[]): any[] {
  const slugById = new Map(categories.map((c) => [String(c.id), String(c.slug)]))
  const used = new Set<string>()
  for (const p of products) {
    const ref = typeof p.categoryRef === 'object' ? p.categoryRef?.id : p.categoryRef
    const slug = ref != null ? slugById.get(String(ref)) : p.category
    if (slug) used.add(String(slug))
  }
  return categories.filter((c) => used.has(String(c.slug)))
}

export function getSitemapData() {
  return unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      const [productsRes, categoriesRes] = await Promise.all([
        payload.find({ collection: 'products', limit: 1000, depth: 0 }),
        payload.find({ collection: 'categories', limit: 100, depth: 0 }),
      ])
      const products = productsRes.docs as any[]
      return { products, categories: withProducts(categoriesRes.docs as any[], products) }
    },
    ['sitemap-data'],
    { revalidate: 3600 },
  )()
}

// A page link for every category that has products, for the "Product categories"
// list shown on every public page (internal links to the category pages). Cached
// like the rest.
export type CategoryLink = { slug: string; label: string }

export function getCategoryLinks() {
  return unstable_cache(
    async (): Promise<CategoryLink[]> => {
      const payload = await getPayloadClient()
      const [categoriesRes, productsRes] = await Promise.all([
        payload.find({
          collection: 'categories',
          sort: 'order',
          limit: 100,
          depth: 0,
          select: { slug: true, label: true },
        }),
        payload.find({
          collection: 'products',
          limit: 1000,
          depth: 0,
          select: { category: true, categoryRef: true },
        }),
      ])
      return withProducts(categoriesRes.docs as any[], productsRes.docs as any[])
        .filter((c) => c.slug && c.label)
        .map((c) => ({ slug: String(c.slug), label: String(c.label) }))
    },
    ['category-links'],
    { revalidate: 3600 },
  )()
}

// A light index of every product and category (ids, names, category links only),
// used by product pages to pick their "related products" without loading the
// whole catalogue each time.
export type ProductIndexItem = {
  id: string | number
  name: string
  categoryId: string | number | null
  legacyCategory: string | null
}
export type CategoryIndexItem = { id: string | number; slug: string; label: string }

export function getProductIndex() {
  return unstable_cache(
    async (): Promise<{ products: ProductIndexItem[]; categories: CategoryIndexItem[] }> => {
      const payload = await getPayloadClient()
      const [productsRes, categoriesRes] = await Promise.all([
        payload.find({
          collection: 'products',
          limit: 1000,
          depth: 0,
          sort: 'name',
          select: { name: true, categoryRef: true, category: true },
        }),
        payload.find({ collection: 'categories', limit: 100, depth: 0, select: { slug: true, label: true } }),
      ])
      return {
        products: (productsRes.docs as any[]).map((p) => ({
          id: p.id,
          name: String(p.name || ''),
          categoryId: p.categoryRef ?? null,
          legacyCategory: p.category ?? null,
        })),
        categories: (categoriesRes.docs as any[])
          .filter((c) => c.slug)
          .map((c) => ({ id: c.id, slug: String(c.slug), label: String(c.label || c.slug) })),
      }
    },
    ['product-index'],
    { revalidate: 300 },
  )()
}
