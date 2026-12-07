// Extra details shown on a product's page, keyed by the product's slug (the last
// part of its URL, e.g. /products/deformed-bar -> 'deformed-bar').
//
// WHY THIS FILE EXISTS: the product page can show a sizes-and-grades table, a
// minimum order and product-specific questions, but those details are not
// recorded anywhere in the system yet. Add them here, product by product, and
// they appear on the page after the next deploy. Nothing is shown for a product
// until it has an entry, and every field is optional -- fill in only what is
// true for that product ("where these apply to the product").
//
// The page already shows, from the product's own record in the admin:
//   name, photo, description, material (grade/type) and usage (typical uses).
//
// Example (kept as a comment on purpose -- do not publish sizes that have not
// been checked):
//
//   'deformed-bar': {
//     sizes: [
//       { size: '10mm x 6m', grade: 'Grade 33' },
//       { size: '12mm x 6m', grade: 'Grade 40', note: 'Also in 9m' },
//     ],
//     minimumOrder: '1 bundle',
//     delivery: 'Delivered to your site in Cavite, Laguna and Metro Manila.',
//     faqs: [
//       { q: 'Are the bars BPS certified?', a: 'Yes ...' },
//     ],
//   },

export type SizeRow = {
  /** e.g. "10mm x 6m" or "75 x 75 x 6mm". */
  size: string
  /** Grade or standard, e.g. "Grade 40". Leave out when it doesn't apply. */
  grade?: string
  /** Short extra note, e.g. "Also in 9m". */
  note?: string
}

export type ProductFaq = { q: string; a: string }

export type ProductExtra = {
  /** Rows of the "Sizes & grades" table. The table appears only when there is at least one. */
  sizes?: SizeRow[]
  /** e.g. "1 bundle". Shown only when filled in. */
  minimumOrder?: string
  /** Replaces the standard delivery sentence for this product. */
  delivery?: string
  /** Questions specific to this product. Shown on the page and published as FAQ markup. */
  faqs?: ProductFaq[]
}

/** What every product page says about delivery unless it has its own. */
export const DEFAULT_DELIVERY =
  'Delivered nationwide across the Philippines from our base in Imus, Cavite. Delivery is scheduled once your quote is confirmed.'

export const PRODUCT_DETAILS: Record<string, ProductExtra> = {
  // 'product-slug': { sizes: [...], minimumOrder: '...', faqs: [...] },
}

export function getProductExtra(slug: string | null | undefined): ProductExtra {
  return (slug && PRODUCT_DETAILS[slug]) || {}
}
