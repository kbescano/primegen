// Extra details shown on a product's page: a sizes-and-specs table, a minimum
// order, a product-specific delivery note and questions. They are entered per
// product in Payload (Products > "Product page details") and read here.
//
// Every field is optional and a block appears on the page only when it has
// something in it. The page also shows, from the same record: name, photo,
// description, material (grade/type) and usage (typical uses).

export type SizeRow = {
  /** e.g. "10mm x 6m" or "75 x 75 x 6mm". */
  size: string
  /** Grade or standard, e.g. "Grade 40". */
  grade?: string
  /** Thickness or pipe schedule, e.g. "3mm" or "Sch 40". */
  thickness?: string
  /** e.g. "6m". */
  length?: string
  /** e.g. "7.4 kg per piece". */
  weight?: string
  /** Optional price, e.g. "P450". */
  startsAt?: string
  /** Short extra note, e.g. "Also in 9m". */
  note?: string
}

export type ProductFaq = { q: string; a: string }

export type ProductExtra = {
  /** Rows of the sizes table. The table appears only when there is at least one. */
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

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/** The page details of a product record, in the shape the product page uses. */
export function productExtraFrom(doc: any): ProductExtra {
  const sizes: SizeRow[] = (Array.isArray(doc?.sizesAndGrades) ? doc.sizesAndGrades : [])
    .map((r: any) => ({
      size: text(r?.size),
      grade: text(r?.grade),
      thickness: text(r?.thickness),
      length: text(r?.length),
      weight: text(r?.weight),
      startsAt: text(r?.startsAt),
      note: text(r?.note),
    }))
    .filter((r: SizeRow) => r.size)

  const faqs: ProductFaq[] = (Array.isArray(doc?.faqs) ? doc.faqs : [])
    .map((f: any) => ({ q: text(f?.question), a: text(f?.answer) }))
    .filter((f: ProductFaq) => f.q && f.a)

  return {
    sizes,
    minimumOrder: text(doc?.minimumOrder),
    delivery: text(doc?.deliveryNote),
    faqs,
  }
}

const PAGE_DETAIL_FIELDS = ['sizesAndGrades', 'minimumOrder', 'deliveryNote', 'faqs', 'seoTitle', 'seoDescription']

/**
 * A product record without its product-page-only details. Lists and carousels
 * pass whole records to the browser, and only a product's own page needs these,
 * so they are left out to keep those pages light.
 */
export function withoutPageDetails<T extends Record<string, any>>(doc: T): T {
  if (!doc || typeof doc !== 'object') return doc
  const copy: Record<string, any> = { ...doc }
  for (const key of PAGE_DETAIL_FIELDS) delete copy[key]
  return copy as T
}
