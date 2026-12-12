// Small helpers for the public site's search/share tags, so product, category
// and static pages all follow the same rules.

import type { Metadata } from 'next'

export const BRAND = 'Primegen Trading Corporation'

// The root layout's title template appends this to every page <title>.
const TITLE_SUFFIX = ` | ${BRAND}`
// Google shows roughly the first 60 characters of a title.
const TITLE_BUDGET = 60

export const DEFAULT_OG_IMAGE = '/branding/primegen_trading_logo.png'

/** "steel-fabrication" -> "Steel Fabrication" (for products that only carry the legacy category slug). */
export function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .trim()
    .replace(/\b([a-z])/g, (c) => c.toUpperCase())
}

/**
 * The category name to show for a product: the linked category's real label,
 * or -- for products that still only have the old text slug -- a readable
 * version of it. A raw slug like "steel-fabrication" must never reach a page
 * title, the visible heading or structured data.
 */
export function categoryDisplayName(material: any): string {
  const label = material?.categoryRef?.label
  if (typeof label === 'string' && label.trim()) return label.trim()
  const slug = material?.category
  if (typeof slug === 'string' && slug.trim()) return humanizeSlug(slug)
  return ''
}

/**
 * Image alt text: the photo's own alt when it is a real description, otherwise
 * `fallback`. File-name-style labels are replaced: a single word or slug
 * ("stiffener-plate"), or a short all-lowercase label ("t bar", "deformed bar").
 */
export function altOr(alt: string | null | undefined, fallback: string): string {
  const a = (alt || '').trim()
  if (!a || !/\s/.test(a)) return fallback
  const words = a.split(/\s+/).length
  const hasCapital = /[A-Z]/.test(a)
  return hasCapital || words >= 4 ? a : fallback
}

/**
 * "Name - Category" when it still fits in a search-result title once the site
 * name is added; otherwise just the name (a clean title beats a cut-off one).
 */
export function productTitle(name: string, category: string): string {
  const cleanName = (name || '').trim()
  const cleanCategory = (category || '').trim()
  if (!cleanCategory || cleanCategory.toLowerCase() === cleanName.toLowerCase()) return cleanName
  const combined = `${cleanName} - ${cleanCategory}`
  return combined.length + TITLE_SUFFIX.length <= TITLE_BUDGET ? combined : cleanName
}

/**
 * A title typed in by hand in the admin (e.g. a product's "Page title for
 * Google"). Returns `text` for the layout's template to add the site name to when
 * it fits in a search-result title, or `{ absolute }` (no site name) when adding it
 * would run past the length Google shows. Null when nothing was typed.
 */
export function customTitle(raw: string | null | undefined): string | { absolute: string } | null {
  const clean = (raw || '').replace(/\s+/g, ' ').trim()
  if (!clean) return null
  return clean.length + TITLE_SUFFIX.length <= TITLE_BUDGET ? clean : { absolute: clean }
}

/**
 * A category page's title: "Sheet Pile Products". Without the word, a category
 * and a product with the same name ("Sheet Pile") end up with identical titles.
 * Kept to one place so the wording can be changed for every category at once;
 * falls back to the bare label if the longer form would not fit.
 */
export function categoryTitle(label: string): string {
  const clean = (label || '').trim()
  if (!clean || /\bproducts$/i.test(clean)) return clean
  const longer = `${clean} Products`
  return longer.length + TITLE_SUFFIX.length <= TITLE_BUDGET ? longer : clean
}

function trimToWord(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 3)
  const lastSpace = cut.lastIndexOf(' ')
  const base = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut
  return `${base.replace(/[\s,;:.\-]+$/, '')}...`
}

/**
 * A meta description of at most `max` characters (Google cuts off around 155-160).
 * Falls back when the supplied text is missing or too thin to be useful
 * (a one-word "Steel Grating" says nothing in a search result), and trims at a
 * word boundary rather than mid-word.
 */
export function seoDescription(
  text: string | null | undefined,
  fallback: string,
  { max = 155, minUseful = 50 }: { max?: number; minUseful?: number } = {},
): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim()
  const chosen = clean.length >= minUseful ? clean : fallback.replace(/\s+/g, ' ').trim()
  return trimToWord(chosen, max)
}

/**
 * Open Graph + Twitter tags for a page. A page's `openGraph` replaces the root
 * layout's rather than merging with it, so anything set on the page loses the
 * site name, locale, url and image unless they are repeated -- this repeats them,
 * and always provides an image (the page's own, else the site logo).
 */
export function socialMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string
  description: string
  path: string
  image?: string | null
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  const picture = image || DEFAULT_OG_IMAGE
  return {
    openGraph: {
      type: 'website',
      locale: 'en_PH',
      siteName: BRAND,
      url: path,
      title,
      description,
      images: [{ url: picture, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [picture],
    },
  }
}
