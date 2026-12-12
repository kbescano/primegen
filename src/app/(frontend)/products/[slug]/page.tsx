import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPayloadClient } from '@/lib/getPayloadClient'
import { safeJsonLdStringify } from '@/lib/safeJsonLd'
import { cloudinaryOptimized } from '@/lib/cloudinaryUrl'
import { BRAND, altOr, categoryDisplayName, customTitle, productTitle, seoDescription, socialMetadata } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { DEFAULT_DELIVERY, productExtraFrom, withoutPageDetails } from '@/content/productDetails'
import Breadcrumbs from '@/components/Breadcrumbs'
import { getProductIndex } from '@/lib/cachedQueries'
import { pickRelated } from '@/lib/related'
import TrackedLink from '@/components/TrackedLink'
import ProductFacts from '@/components/ProductFacts'
import WeightCalculatorForm, { type CalcProduct } from '@/components/WeightCalculatorForm'
import RelatedMaterialsGrid from '@/components/RelatedMaterialsCarousel'
import ScrollReveal from '@/components/ScrollReveal'
import TypewriterEffect from '@/components/TypewriterReveal'

export const revalidate = 60

// Looks up a product by slug first (the normal path going forward). If
// that finds nothing AND the param is purely numeric, falls back to an
// ID lookup -- this is what keeps old /products/65-style links (already
// indexed by Google or shared with clients before this change) working
// instead of 404ing.
async function findProductBySlugOrId(payload: any, slugOrId: string) {
  const bySlug = await payload.find({
    collection: 'products',
    where: { slug: { equals: slugOrId } },
    limit: 1,
    depth: 2,
  })
  if (bySlug.docs.length > 0) {
    return { doc: bySlug.docs[0], matchedBy: 'slug' as const }
  }

  if (/^\d+$/.test(slugOrId)) {
    try {
      const byId = await payload.findByID({ collection: 'products', id: slugOrId, depth: 2 })
      if (byId) return { doc: byId, matchedBy: 'id' as const }
    } catch {
      // fall through to notFound()
    }
  }

  return null
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const payload = await getPayloadClient()
    const result = await findProductBySlugOrId(payload, slug)
    if (!result) return { title: 'Product Not Found', robots: { index: false, follow: false } }
    const material = result.doc

    // A readable category name -- products that only have the old text slug
    // used to leak it ("steel-fabrication") straight into the page title.
    const categoryName = categoryDisplayName(material)
    // A title typed in the admin ("Page title for Google") wins over the automatic one.
    const typedTitle = customTitle(material.seoTitle)
    const title = typedTitle ?? productTitle(material.name, categoryName)
    const shareTitle = typeof typedTitle === 'object' && typedTitle ? typedTitle.absolute : (title as string)
    // Prefer the product's own description (real, specific content -- good
    // for search) over the generic boilerplate, which serves as the fallback
    // for products with no description or one too thin to mean anything (a
    // bare "Steel Grating"). Either way it's trimmed at a word boundary to
    // ~155 chars, where Google cuts results off, instead of left to be cut
    // mid-sentence.
    const typedDescription = typeof material.seoDescription === 'string' ? material.seoDescription.trim() : ''
    const description = seoDescription(
      typedDescription || material.description,
      `${material.name} from ${BRAND}, steel and construction materials supplier in Imus, Cavite, delivering nationwide. Request a quote today.`,
      typedDescription ? { minUseful: 1 } : undefined,
    )
    // Same canonical target the page body redirects legacy /products/<id>
    // URLs to -- declared here too so the <head> is correct even on the
    // request that's about to 301, and for any client that reads metadata
    // without following the redirect.
    const canonicalPath = `/products/${material.slug || material.id}`
    const photo = material.photo?.url ? cloudinaryOptimized(material.photo.url, 1200) : null

    return {
      title,
      description,
      alternates: { canonical: canonicalPath },
      // Share tags: always include an image (the product photo, else the site
      // logo) plus the site name/locale/url a page-level openGraph would drop.
      ...socialMetadata({ title: shareTitle, description, path: canonicalPath, image: photo }),
    }
  } catch {
    return { title: 'Product' }
  }
}

// Categories whose products are sold by weight, so the weight calculator helps.
const WEIGHT_CALC_CATEGORIES = new Set(['steel-bars', 'steel-plates', 'beams', 'pipe', 'stainless'])

const APPLICABLE_PRODUCTS: CalcProduct[] = [
  { id: 'deformed-bar', name: 'Deformed Bar', shape: 'round-bar', density: 7850, standardLength: 6 },
  { id: 'angle-bar', name: 'Angle Bar', shape: 'angle-bar', density: 7850, standardLength: 6 },
  { id: 'channel-bar', name: 'Channel Bar', shape: 'c-channel', density: 7850, standardLength: 6 },
  { id: 'square-bar', name: 'Square Bar', shape: 'square-bar', density: 7850, standardLength: 6 },
  { id: 'plain-round-bar', name: 'Plain Round Bar', shape: 'round-bar', density: 7850, standardLength: 6 },
  { id: 'rectangular-bar', name: 'Rectangular Bar', shape: 'flat-bar', density: 7930, standardLength: 6 },
  { id: 'flat-bar', name: 'Flat Bar', shape: 'flat-bar', density: 7850, standardLength: 6 },
  { id: 'tubular', name: 'Tubular Pipe', shape: 'round-pipe', density: 7850, standardLength: 6 },
  { id: 'square-tube', name: 'Square Tube', shape: 'square-tube', density: 7850, standardLength: 6 },
  { id: 'c-purlins', name: 'C-Purlins', shape: 'c-channel', density: 7850, standardLength: 6 },
  { id: 'i-beam', name: 'I Beam', shape: 'i-beam', density: 7850, standardLength: 6 },
  { id: 'h-beam', name: 'H Beam', shape: 'i-beam', density: 7850, standardLength: 6 },
  { id: 'bi-pipe', name: 'B.I. Pipe', shape: 'round-pipe', density: 7850, standardLength: 6 },
  { id: 'gi-pipe', name: 'G.I. Pipe', shape: 'round-pipe', density: 7850, standardLength: 6 },
  { id: 'copper-pipe', name: 'Copper Pipe', shape: 'round-pipe', density: 8960, standardLength: 6 },
  { id: 'stainless-pipe', name: 'Stainless Pipe', shape: 'round-pipe', density: 7930, standardLength: 6 },
  { id: 'base-plate', name: 'Base Plate', shape: 'sheet-plate', density: 7850, standardLength: 1 },
  { id: 'mild-steel-plate', name: 'Mild Steel Plate', shape: 'sheet-plate', density: 7850, standardLength: 1 },
  { id: 'chequered-plate', name: 'Chequered Plate', shape: 'sheet-plate', density: 7850, standardLength: 1 },
  { id: 'gi-sheet', name: 'G.I. Sheet', shape: 'sheet-plate', density: 7850, standardLength: 1 },
  { id: 'copper-sheet', name: 'Copper Sheet', shape: 'sheet-plate', density: 8960, standardLength: 1 },
  { id: 'stainless-sheet', name: 'Stainless Sheet', shape: 'sheet-plate', density: 7930, standardLength: 1 },
]

export default async function MaterialDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()

  const result = await findProductBySlugOrId(payload, slug)
  if (!result) notFound()
  const { doc: material, matchedBy } = result

  // ✨ The redirect: if someone landed here via the OLD numeric-ID URL
  // (e.g. someone clicked a Google result or old bookmark at /products/65),
  // 301-redirect to the canonical slug URL. This transfers SEO value to
  // the new URL instead of leaving two indexable URLs for the same
  // product, and keeps old links from silently working forever as
  // duplicate content.
  if (matchedBy === 'id' && material.slug) {
    redirect(`/products/${material.slug}`)
  }

  // This product's category page. Most products are linked to a category; a few only
  // have the old category code, which matches a category page's slug exactly -- so
  // they still get a category link, a breadcrumb and related products from it.
  const index = await getProductIndex()
  const linkedId = typeof material.categoryRef === 'object' ? material.categoryRef?.id : material.categoryRef
  const categoryDoc =
    index.categories.find((c) => linkedId != null && String(c.id) === String(linkedId)) ||
    index.categories.find((c) => c.slug === material.category) ||
    null
  const categoryLabel = categoryDoc?.label || categoryDisplayName(material) || 'Products'

  // Related products: the next four in this category (name order, wrapping round), so
  // every product gets the same number of links in (see lib/related.ts).
  const categoryKeyOf = (p: { categoryId: string | number | null; legacyCategory: string | null }) =>
    p.categoryId != null
      ? String(p.categoryId)
      : index.categories.find((c) => c.slug === p.legacyCategory)?.id != null
        ? String(index.categories.find((c) => c.slug === p.legacyCategory)!.id)
        : null
  const familyKey = categoryDoc ? String(categoryDoc.id) : null
  const family = familyKey ? index.products.filter((p) => categoryKeyOf(p) === familyKey) : []
  const picked = pickRelated(family, index.products, material.id, 4)
  const relatedDocs = picked.length
    ? (
        await payload.find({
          collection: 'products',
          where: { id: { in: picked.map((p) => p.id) } },
          limit: picked.length,
        })
      ).docs
    : []
  // find() doesn't keep the order it was asked in; put them back.
  const related = {
    docs: picked
      .map((p) => (relatedDocs as any[]).find((d) => String(d.id) === String(p.id)))
      .filter(Boolean)
      .map(withoutPageDetails),
  }

  const materialNameLower = material.name?.toLowerCase() || ''
  const calcProduct: CalcProduct | null = APPLICABLE_PRODUCTS.find(
    (p) => materialNameLower === p.name.toLowerCase() || materialNameLower.includes(p.name.toLowerCase())
  ) || null

  // The full calculator is offered on steel products: the ones with a calculator on
  // their own page (matched by name) and those filed in a weight-based category.
  const categoryKey = categoryDoc?.slug || material.category
  const offerCalculatorLink = Boolean(calcProduct) || WEIGHT_CALC_CATEGORIES.has(String(categoryKey))

  const images = [material.photo, material.hoverPhoto]
    .filter((p: any) => p?.url)
    .map((p: any) => ({ ...p, url: cloudinaryOptimized(p.url, 900, 'q_auto:eco') }))

  const productUrl = `/products/${material.slug || material.id}`
  const extra = productExtraFrom(material)

  // Only properties that belong to a schema.org Product. (An earlier version put
  // `availability` here, which is a property of an Offer, not a Product.)
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${SITE.url}${productUrl}#product`,
    name: material.name,
    description:
      material.description ||
      `${material.name} available from Primegen Trading Corporation.`,
    image: images.map((img: any) => img.url),
    brand: {
      '@type': 'Brand',
      name: 'Primegen Trading Corporation',
    },
    category: categoryLabel,
    ...(material.material?.trim() ? { material: material.material.trim() } : {}),
    url: `${SITE.url}${productUrl}`,
  }

  // Home > Products > Category > this product. The category crumb only appears
  // for products that are linked to a real category page.
  const categoryCrumb = categoryDoc
    ? [{ name: categoryDoc.label, href: `/products/category/${categoryDoc.slug}` }]
    : []
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    ...categoryCrumb,
    { name: material.name, href: productUrl },
  ]

  // Alt text that says what the picture is (name + category), unless the photo
  // record already has a real description. File-name-style alts ("stiffener-plate")
  // are replaced.
  const imageAlt = altOr(
    images[0]?.alt,
    categoryLabel && categoryLabel !== 'Products' ? `${material.name} - ${categoryLabel}` : material.name,
  )

  return (
    <section className="py-24 md:py-32 bg-[#05100d] min-h-screen selection:bg-[#149911]/30 selection:text-white relative overflow-hidden">

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(productJsonLd) }}
      />

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-[#149911]/[0.08] blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-[1360px] mx-auto px-6 lg:px-12 xl:px-20 relative z-10">

        {/* Top Header Row - High End Editorial */}
        <ScrollReveal className="group/header border-b border-[#fdfffc]/10 pb-8 mb-12 flex flex-col md:flex-row md:justify-between md:items-end gap-6 relative">
          <div className="absolute top-0 right-0 w-32 h-[2px] bg-[#149911] hidden md:block transition-all duration-700 ease-out group-hover/header:w-64" />

          <div>
            <Breadcrumbs items={crumbs} className="mb-6" />
            <div className="w-12 h-[4px] bg-[#149911] mb-6 transition-all duration-500 ease-out group-hover/header:w-24" />
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#fdfffc]/50 mb-3 min-h-[1.5em]">
              <TypewriterEffect text={categoryLabel} speed={30} delay={100} />
            </p>
            <h1 className="text-[40px] md:text-[56px] lg:text-[64px] font-medium tracking-tight text-[#fdfffc] leading-[0.95] uppercase min-h-[1.2em]">
              {/* srText: the typed copy ends in a full stop; search engines get the clean name. */}
              <TypewriterEffect text={`${material.name}.`} srText={material.name} speed={40} delay={300} />
            </h1>
          </div>

          <div className="flex items-center gap-3 md:pb-2">
            <span className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#fdfffc] px-4 py-2 bg-[#fdfffc]/5 border border-[#fdfffc]/10 rounded-md backdrop-blur-md hover:bg-[#fdfffc]/10 transition-colors duration-500 cursor-default">
              <span className="relative flex w-1.5 h-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#149911] opacity-60" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#149911]" />
              </span>
              <TypewriterEffect text="Standard Pricing Applies" speed={25} delay={600} />
            </span>
          </div>
        </ScrollReveal>

        {/* Main 2-Column Grid */}
        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-x-16 gap-y-16">

          {/* Left Column: Media Gallery */}
          <ScrollReveal className="flex flex-col h-full">
            <div className="p-8 md:p-16 w-full flex flex-col items-center relative overflow-hidden group h-full justify-center bg-[#0a1a15]/80 backdrop-blur-xl border border-[#fdfffc]/5 rounded-2xl hover:border-[#149911]/30 hover:shadow-[0_20px_60px_-15px_rgba(20,153,17,0.15)] transition-all duration-700 ease-out">

              <div className="relative w-full aspect-[4/3] mb-8 overflow-hidden rounded-xl">
                {images[0]?.url ? (
                  <>
                  <Image
                    src={images[0].url}
                    alt={imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-contain drop-shadow-sm transition-transform duration-[1200ms] ease-out group-hover:scale-110 z-10"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#0a1a15]/10 via-transparent to-[#0a1a15]/40 z-20 pointer-events-none" />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#fdfffc]/20 text-[10px] uppercase tracking-widest font-bold">
                    <TypewriterEffect text="No Image Available" delay={800} />
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 justify-center items-center mt-4 absolute bottom-8 z-30">
                  {images.map((img: any, i: number) => (
                    <div
                      key={i}
                      className={`relative h-[3px] transition-all duration-500 ease-out cursor-pointer rounded-full origin-center animate-in fade-in zoom-in-75 ${i === 0 ? 'w-10 bg-[#fdfffc]' : 'w-4 bg-[#fdfffc]/20 hover:bg-[#fdfffc]/50'}`}
                      style={{ animationDelay: `${900 + i * 80}ms`, animationFillMode: 'backwards' }}
                      aria-label={`View image ${i + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </ScrollReveal>

          {/* Right Column: Content & Specs */}
          <ScrollReveal style={{ transitionDelay: '150ms' }} className="flex flex-col pt-2 lg:pr-4">

            <div className="flex flex-col mb-12">

              <h2 className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#fdfffc]/40 mb-6 min-h-[1.5em]">
                <TypewriterEffect text="Material Specifications" speed={30} delay={600} />
              </h2>

              {material.description && (
                <div className="flex gap-6 py-6 border-t border-[#fdfffc]/10 group cursor-default">
                  <div className="w-8 flex-shrink-0 flex justify-center text-[#149911] mt-1 transition-transform duration-700 ease-out group-hover:scale-125 group-hover:-rotate-6">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
                      <path d="M4 6h16M4 12h16M4 18h7"/>
                    </svg>
                  </div>
                  <p className="text-[15px] md:text-[16px] font-medium text-[#fdfffc]/80 leading-relaxed min-h-[3em]">
                    <TypewriterEffect text={material.description} speed={15} delay={800} />
                  </p>
                </div>
              )}

              <div className="flex gap-6 py-6 border-t border-[#fdfffc]/10 group cursor-default">
                <div className="w-8 flex-shrink-0 flex justify-center text-[#149911] mt-1 transition-transform duration-700 ease-out group-hover:scale-125 group-hover:rotate-6">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
                    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.73V8z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <div>
                  <p className="text-[15px] md:text-[16px] font-bold text-[#fdfffc] mb-2 uppercase tracking-wide transition-colors duration-500 group-hover:text-[#149911] min-h-[1.5em]">
                    <TypewriterEffect text={material.inStock ? 'In Stock / Ready' : 'Currently Unavailable'} speed={25} delay={1100} />
                  </p>
                  <p className="text-[13px] md:text-[14px] text-[#fdfffc]/60 font-medium min-h-[1.5em]">
                    <TypewriterEffect text={extra.delivery?.trim() || DEFAULT_DELIVERY} speed={12} delay={1300} />
                  </p>
                </div>
              </div>

              {/* Material, typical uses, minimum order, sizes & grades, questions --
                  each shows only when there is something to say (see content/productDetails.ts). */}
              <ProductFacts
                name={material.name}
                material={material.material}
                usage={material.usage}
                extra={extra}
              />
              <div className="border-t border-[#fdfffc]/10" />
            </div>

            {calcProduct && (
              <div className="mb-10 group">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.2em] text-[#fdfffc]/40 mb-4 transition-colors duration-500 group-hover:text-[#149911] min-h-[1.5em]">
                  <TypewriterEffect text="Weight Calculator" delay={1500} />
                </h3>
                <div className="bg-[#0a1a15]/80 backdrop-blur-xl border border-[#fdfffc]/5 rounded-xl p-8 transition-colors duration-700 group-hover:border-[#149911]/30 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#149911] transition-transform duration-700 origin-bottom scale-y-50 group-hover:scale-y-100" />
                  <WeightCalculatorForm products={[calcProduct]} />
                </div>
              </div>
            )}

            {offerCalculatorLink && (
              <p className="mb-6 text-[13px] text-[#fdfffc]/60">
                Planning an order?{' '}
                <Link
                  href="/calculator"
                  className="font-semibold text-[#2dd4bf] underline-offset-4 hover:text-[#5eead4] hover:underline"
                >
                  Estimate steel weight with the weight calculator
                </Link>
              </p>
            )}

            <TrackedLink
              href={`/quote?product=${material.id}`}
              event="quote_click"
              location="product_page"
              className="relative flex items-center justify-center w-full text-[#149911] py-5 mt-auto overflow-hidden group cursor-pointer border border-[#149911] rounded-lg"
            >
              <span className="absolute inset-0 bg-[#149911] transform scale-x-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:scale-x-100" />

              <span className="relative z-10 flex items-center gap-4 text-[13px] font-bold uppercase tracking-[0.2em] transition-colors duration-300 text-[#149911] group-hover:text-[#fdfffc]">
                Request a Quote

                <span className="relative flex items-center justify-center w-5 h-5 overflow-hidden">
                  <span className="absolute flex transition-transform duration-500 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:translate-x-6">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </span>
                  <span className="absolute flex -translate-x-6 transition-transform duration-500 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:translate-x-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </span>
                </span>
              </span>
            </TrackedLink>

          </ScrollReveal>
        </div>

        {/* Bottom Callout Banner - Monolithic Block */}
        <ScrollReveal style={{ transitionDelay: '250ms' }} className="bg-[#0a1a15] text-[#fdfffc] mt-24 p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-12 w-full relative overflow-hidden group border border-[#fdfffc]/10 rounded-2xl transition-all duration-700 ease-out hover:-translate-y-1.5 hover:border-[#149911]/50 hover:shadow-[0_20px_60px_-15px_rgba(20,153,17,0.2)]">

          <div className="absolute -right-24 -top-24 w-80 h-80 bg-[#149911]/[0.15] rounded-full blur-[100px] pointer-events-none transition-opacity duration-700 opacity-40 group-hover:opacity-100" />

          <div className="border border-[#149911]/40 p-5 bg-[#fdfffc]/5 backdrop-blur-sm shrink-0 rounded-lg transition-transform duration-700 ease-out group-hover:scale-110 group-hover:rotate-3">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#149911" strokeWidth="1.5" strokeLinecap="square">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
          <div className="flex flex-col relative z-10">
            <h4 className="text-[20px] md:text-[24px] font-medium tracking-tight mb-3 text-[#fdfffc] min-h-[1.5em]">
              <TypewriterEffect text="Scale Your Project Supply Chain" speed={25} delay={300} />
            </h4>
            <p className="text-[14px] md:text-[15px] text-[#fdfffc]/60 font-medium max-w-2xl leading-relaxed min-h-[3em]">
              <TypewriterEffect text="Customize quantities, track precise dimensions, and adjust delivery schedules across your entire industrial pipeline with accuracy and speed." speed={15} delay={800} />
            </p>
          </div>
        </ScrollReveal>

        {/* Related Products */}
        {related.docs.length > 0 && (
          <ScrollReveal style={{ transitionDelay: '350ms' }} className="mt-32">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4 group/related">
              <div>
                <div className="w-8 h-[3px] bg-[#149911] mb-4 transition-all duration-700 ease-out group-hover/related:w-16" />
                <h2 className="text-[32px] md:text-[40px] font-medium tracking-tight text-[#fdfffc] leading-none min-h-[1.2em]">
                  <TypewriterEffect text="Related Products." srText="Related Products" speed={40} delay={400} />
                </h2>
              </div>
              <a href="/products" className="group/link inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fdfffc]/80 hover:text-[#149911] transition-colors border-b border-transparent hover:border-[#149911] pb-1 min-h-[1.5em]">
                <TypewriterEffect text="View Catalog" speed={30} delay={800} />
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className="transition-transform duration-300 group-hover/link:translate-x-1">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>

            <div className="w-full">
              <RelatedMaterialsGrid products={related.docs as any} />
            </div>
          </ScrollReveal>
        )}

      </div>
    </section>
  )
}