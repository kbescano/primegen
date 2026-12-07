import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import SiteHeader from '@/components/SiteHeader'
import MobileContactBar from '@/components/MobileContactBar'
import CategoryLinks from '@/components/CategoryLinks'
import { getCategoryLinks } from '@/lib/cachedQueries'
import Script from 'next/script'
import { SITE } from '@/lib/site'
import { TRACKING, googleTagEnabled } from '@/lib/tracking'
import { safeJsonLdStringify } from '@/lib/safeJsonLd'
import './globals.css'

// Self-hosted at build time (no runtime request to fonts.googleapis.com,
// and no render-blocking CSS @import) -- exposed as a CSS variable that
// tailwind.config.ts's fontFamily.sans reads, same family Tailwind's
// font-sans utility already expected.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-inter',
})

const siteUrl = SITE.url

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // ✨ Swapped "Construction Materials" for "Steel & Building Materials" --
  // matches the page's own most-frequent content keywords (steel, building)
  // per RankMath's SEO analyzer, still 57 chars (under the ~60-char cutoff).
  title: {
    default: 'Primegen Trading Corporation | Steel & Building Materials',
    template: '%s | Primegen Trading Corporation',
  },
  icons: {
    icon: '/branding/primegen_trading_logo.png',
  },
  // ✨ Trimmed from 208 to 155 chars -- RankMath flags anything over 160 as
  // likely truncated in SERPs; still names the core product categories.
  description:
    'Primegen Trading Corporation supplies steel bars, pipes, roofing, fencing, and PPE to contractors across Cavite and the Philippines. Request a quote today.',
  alternates: { canonical: '/' },
  // Optional extra Search Console ownership check by HTML tag. The site is verified by a
  // DNS record instead, so this stays empty unless NEXT_PUBLIC_GSC_VERIFICATION is set.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
  openGraph: {
    type: 'website',
    locale: 'en_PH',
    url: siteUrl,
    siteName: 'Primegen Trading Corporation',
    title: 'Primegen Trading Corporation | Steel & Building Materials',
    description:
      'Primegen Trading Corporation supplies steel bars, pipes, roofing, fencing, and PPE to contractors across Cavite and the Philippines. Request a quote today.',
    images: [
      {
        // ✨ was '/branding/primegen-logo.png' (hyphen) -- standardized to
        // the underscore filename, which is the one confirmed to actually
        // exist (it's the file rendering in your live site header)
        url: '/branding/primegen_trading_logo.png',
        width: 1200,
        height: 630,
        alt: 'Primegen Trading Corporation',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Primegen Trading Corporation | Steel & Building Materials',
    description:
      'Primegen Trading Corporation supplies steel bars, pipes, roofing, fencing, and PPE to contractors across Cavite and the Philippines. Request a quote today.',
    images: ['/branding/primegen_trading_logo.png'],
  },
}

const localBusinessJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HardwareStore',
  '@id': `${SITE.url}/#business`,
  name: SITE.name,
  description:
    'Supplier of steel bars, pipes, roofing, fencing, and PPE to contractors across Cavite and the Philippines.',
  image: `${SITE.url}/branding/primegen_trading_logo.png`,
  logo: `${SITE.url}/branding/primegen_trading_logo.png`,
  url: SITE.url,
  telephone: SITE.phone.markup,
  email: SITE.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.locality,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: SITE.geo.latitude,
    longitude: SITE.geo.longitude,
  },
  areaServed: {
    '@type': 'Country',
    name: 'Philippines',
  },
  priceRange: '$$',
  // Open weekdays only (see lib/site.ts).
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: SITE.hours.days,
      opens: SITE.hours.opens,
      closes: SITE.hours.closes,
    },
  ],
  // Added only once these are configured (see lib/site.ts).
  ...(SITE.facebookUrl ? { sameAs: [SITE.facebookUrl] } : {}),
  ...(SITE.mapUrl ? { hasMap: SITE.mapUrl } : {}),
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const categoryLinks = await getCategoryLinks().catch(() => [])
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(localBusinessJsonLd) }}
        />
      </head>
      {/* pb-14 (phones only) keeps the page's last line clear of the fixed call/Viber bar. */}
      <body className="pb-14 md:pb-0">
        <SiteHeader />
        <main>{children}</main>
        <CategoryLinks categories={categoryLinks} />
        <MobileContactBar />
        {/* Google tag (Google Analytics), exactly as Google provides it. Only on the live
            site, never `next dev` or a preview deployment (lib/tracking.ts). This layout is
            the public website's only -- the admin has its own layout, so it is never tracked. */}
        {googleTagEnabled() && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${TRACKING.googleTagId}`}
              strategy="afterInteractive"
            />
            <Script id="google-tag" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}