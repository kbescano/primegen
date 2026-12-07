import Link from 'next/link'
import { safeJsonLdStringify } from '@/lib/safeJsonLd'
import { SITE } from '@/lib/site'

export type Crumb = { name: string; href: string }

// Visible breadcrumb trail (Home > Products > Pipes > ...) plus the matching
// BreadcrumbList markup, so Google can show the path under the page title in
// results. It also gives every product a real link up to its category.
// The last crumb is the current page and isn't a link.
export default function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  if (items.length === 0) return null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${SITE.url}${c.href}`,
    })),
  }

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }} />
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fdfffc]/50">
        {items.map((c, i) => {
          const last = i === items.length - 1
          return (
            <li key={c.href} className="flex items-center gap-2 min-w-0">
              {last ? (
                <span aria-current="page" className="truncate text-[#fdfffc]/80">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.href} className="transition-colors hover:text-[#149911]">
                    {c.name}
                  </Link>
                  <span aria-hidden="true" className="text-[#fdfffc]/25">
                    /
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
