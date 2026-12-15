'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { CategoryLink } from '@/lib/cachedQueries'

// "Product categories": a link to every category page, at the bottom of every
// public page. It gives each category page links from all pages of the site, which
// helps Google find them and judge their importance. The home page already has
// the same list in its footer, so it is skipped there.
//
// On the live host (Vercel) the home page is built ahead of time under the path
// "/index", not "/". Checking for "/" alone let the strip render on the home page
// and, when a visitor then clicked to another page, React left that copy behind
// and the next page added its own, so the list showed twice. Both spellings are
// the home page.
const HOME_PATHS = new Set(['/', '/index'])

export default function CategoryLinks({ categories }: { categories: CategoryLink[] }) {
  const pathname = usePathname()
  if (HOME_PATHS.has(pathname) || categories.length === 0) return null

  return (
    <nav aria-label="Product categories" className="bg-[#05100d] border-t border-[#fdfffc]/10">
      <div className="max-w-[1360px] mx-auto px-6 lg:px-12 xl:px-20 py-10">
        <p className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#149911]">
          <span className="h-px w-5 bg-[#149911]" />
          Product categories
        </p>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-3 text-[13px]">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/products/category/${c.slug}`}
                className="text-[#fdfffc]/65 transition-colors hover:text-[#2fd02b]"
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
