import { safeJsonLdStringify } from '@/lib/safeJsonLd'
import type { ProductExtra } from '@/content/productDetails'

// The factual blocks on a product page that search engines (and buyers) look
// for: what it's made of, what it's used for, sizes and specs, minimum order,
// and any product-specific questions. Every block appears only when there is
// something true to put in it, and all of it is plain server-rendered text.

const row = 'flex gap-6 py-6 border-t border-[#fdfffc]/10'
const iconCol = 'w-8 flex-shrink-0 flex justify-center text-[#149911] mt-1'
const heading = 'text-[11px] font-bold uppercase tracking-[0.2em] text-[#fdfffc]/40 mb-2'
const body = 'text-[15px] md:text-[16px] font-medium text-[#fdfffc]/80 leading-relaxed'

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <div className={iconCol} aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
        {children}
      </svg>
    </div>
  )
}

export default function ProductFacts({
  name,
  material,
  usage,
  extra,
}: {
  name: string
  material?: string | null
  usage?: string | null
  extra: ProductExtra
}) {
  const sizes = (extra.sizes ?? []).filter((r) => r.size?.trim())
  // Only the columns that have a value in at least one row.
  const columns = [
    { key: 'grade', label: 'Grade' },
    { key: 'thickness', label: 'Thickness / schedule' },
    { key: 'length', label: 'Length' },
    { key: 'weight', label: 'Weight' },
    { key: 'startsAt', label: 'Starts at' },
    { key: 'note', label: 'Note' },
  ] as const
  const shownColumns = columns.filter((c) => sizes.some((r) => r[c.key]?.trim()))
  const faqs = (extra.faqs ?? []).filter((f) => f.q?.trim() && f.a?.trim())

  const faqJsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null

  return (
    <>
      {material?.trim() && (
        <div className={row}>
          <Icon>
            <path d="M12 2l9 5v10l-9 5-9-5V7z" />
            <path d="M12 22V12M3 7l9 5 9-5" />
          </Icon>
          <div>
            <h2 className={heading}>Material</h2>
            <p className={body}>{material.trim()}</p>
          </div>
        </div>
      )}

      {usage?.trim() && (
        <div className={row}>
          <Icon>
            <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />
          </Icon>
          <div>
            <h2 className={heading}>Typical uses</h2>
            <p className={body}>{usage.trim()}</p>
          </div>
        </div>
      )}

      {extra.minimumOrder?.trim() && (
        <div className={row}>
          <Icon>
            <path d="M3 6h18M6 6v14h12V6M9 10h6" />
          </Icon>
          <div>
            <h2 className={heading}>Minimum order</h2>
            <p className={body}>{extra.minimumOrder.trim()}</p>
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className={`${row} flex-col gap-3`}>
          <h2 className={heading}>Sizes &amp; specs</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px] text-[#fdfffc]/80">
              <caption className="sr-only">Available sizes and specifications for {name}</caption>
              <thead>
                <tr className="border-b border-[#fdfffc]/15 text-[11px] font-bold uppercase tracking-[0.15em] text-[#fdfffc]/50">
                  <th scope="col" className="py-2 pr-6 font-bold">Size</th>
                  {shownColumns.map((c) => (
                    <th key={c.key} scope="col" className="py-2 pr-6 font-bold">{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizes.map((r, i) => (
                  <tr key={`${r.size}-${i}`} className="border-b border-[#fdfffc]/10 last:border-b-0">
                    <th scope="row" className="py-2.5 pr-6 font-medium text-[#fdfffc]">{r.size}</th>
                    {shownColumns.map((c) => (
                      <td key={c.key} className="py-2.5 pr-6">{r[c.key] ?? ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {faqs.length > 0 && (
        <div className={`${row} flex-col gap-3`}>
          {faqJsonLd && (
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(faqJsonLd) }} />
          )}
          <h2 className={heading}>Questions about {name}</h2>
          <div className="flex flex-col">
            {faqs.map((f, i) => (
              <details key={i} className="group border-b border-[#fdfffc]/10 last:border-b-0 py-3">
                <summary className="cursor-pointer list-none text-[15px] font-semibold text-[#fdfffc] marker:hidden">
                  {f.q}
                </summary>
                <p className="mt-2 text-[14px] leading-relaxed text-[#fdfffc]/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
