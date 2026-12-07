# G1: Website SEO fix pack and tracking — status

Site: primegentradingcorporation.com. The site has **70** product pages (the scope says "approximately 75").

Legend: **Live** = already deployed and checked on the live site. **Built** = in the code, checked on a test build, goes live on the next deploy. **Needs you** = cannot be finished without information only you have.

## Scope and status

| G1 item | Status |
|---|---|
| **Tracking: Google Analytics, Search Console, PostHog** | **Built**, using the IDs from the Primegen Tracking Setup guide. Google tag and PostHog load on the live site only. Search Console still needs the DNS record (step 1 below). |
| **Tracking: count clicks on Viber, call and quote buttons/links** | **Built**, as the guide specifies: `track()` helper called from each button's `onClick`; events `call_click`, `viber_click`, `quote_click`, each with a `location`. |
| **Product pages: heading** | **Live.** The H1 holds the product name in the page source (70/70). |
| **Product pages: body text visible to Google** | **Built.** The description, "Material Specifications" and delivery text were typed in by animation, so crawlers got almost none of it (454 characters on the page checked). Now every page serves 796–1,500 characters (median 1,148). |
| **Product pages: uses** | **Built.** Shows the "Typical uses" already stored for 67 of 70 products. |
| **Product pages: material / grade type** | **Built.** Shows the "Material" already stored for 24 of 70 products. |
| **Product pages: delivery information** | **Built.** Standard sentence on every product, overridable per product. |
| **Product pages: size and grade table, minimum order** | **Needs you.** The table and fields are built and appear as soon as data exists, but sizes, grades and minimum orders are not recorded anywhere in the system. See "Filling in product details". |
| **Titles and descriptions, every public page** | **Live.** All 70 products, 15 categories and the main pages: unique, within length. |
| **Search markup: business** | **Live**; Built now adds `@id`, logo, description, **opening hours (Mon–Fri 8:00–17:00)** and the Facebook page. The Google Maps link is added when you provide it. |
| **Search markup: product** | **Live**, and the invalid `availability` field is removed (Built). |
| **Search markup: FAQ** | **Live** on About. Product FAQs appear when you add questions for a product. |
| **Search markup: breadcrumb** | **Built.** Visible trail and markup on all 70 products and 15 categories. |
| **Clean-up: sitemap** | **Live.** 91 URLs, all return 200, real last-modified dates on products and categories. |
| **Clean-up: broken links** | **Checked, nothing to fix.** 0 of 201 internal link targets broken. |
| **Clean-up: image sizes** | **Built.** Product, category, related, listing and Deliveries images (all 257) are now size-capped. |
| **Clean-up: image alt text** | **Built.** File-name alts ("stiffener-plate") replaced with e.g. "Stiffener Plate - Steel Fabrication". |
| **Clean-up: internal links** | **Built.** Each product now links up to its category and Products through the breadcrumb. |
| **Contact: one phone number** | **Built.** Header, footer, About, 404 page, mobile bar and business markup all show the website-leads number **0947 150 5272** (one setting: `src/lib/site.ts`). Printed quotations, POs and delivery documents keep their own numbers by design. |
| **Contact: Viber and call buttons on mobile** | **Built.** Fixed Call / Viber bar on phones, on every page. |
| **Handover: before-and-after report** | This document. Re-run the live check after deploy to confirm the "after" column. |
| **Handover: 30-minute walkthrough** | A meeting; not something the code can do. |

## Before and after

| Measure | Before | After (test build) |
|---|---|---|
| Phone numbers on the public pages | 2 old numbers (About page showed both in one broken link) | 1 (the new main number) |
| Readable text on a product page | 454 characters | 796 – 1,500 (median 1,148) |
| Breadcrumbs | none | 70 products + 15 categories |
| Invalid `availability` in product markup | 70 pages | 0 |
| Product-page images without a size cap | all | 0 of 449 |
| Delivery-page images without a size cap | 257 of 257 | 0 of 257 |
| Example image weight (WebP) | 461 KB and 216 KB | 127 KB and 60 KB (-72% each) |
| Photo alt text | file-name style ("stiffener-plate") | name + category |
| Broken internal links | 0 of 201 | 0 of 201 |
| Sitemap URLs returning 200 | 91 of 91 | 91 of 91 |
| Rank Math score (homepage, product page) | 92, 92 | same: the tool's own Mobile Speed test fails, which caps it at 92 |

## G1 Clean-up List (Penn, Dec 5): status of each item

| # | Item | Status |
|---|---|---|
| 1 | Replace both old numbers with (0947) 150 5272; add mobile call and Viber buttons | **Done.** 0 of 91 pages show an old number; every page has the new `tel:` link, the Call/Viber bar and the business markup telephone `+63 947 150 5272`; the About link now dials. **Before the Viber button stays live: Nica must confirm the number is on Viber.** To hide it meanwhile, set `viberEnabled: false` in `src/lib/site.ts`. |
| 2 | Limit image widths in the Cloudinary addresses | **Done, in code.** Every image has a width cap; catalog photos also use Cloudinary's lighter `q_auto:eco`. All 397 images measure under 200 KB (the list had 9 over). The Gabion Wire Mesh photo is so detailed it needs a smaller cap of its own (`HEAVY_SOURCES` in `src/lib/cloudinaryUrl.ts`). |
| 3 | Point the delivery filter pages' canonical to /deliveries | **Done.** All 40 filtered versions now name `/deliveries` as the main page. Merging the duplicate location names in Payload is not part of this change. |
| 4 | Category links in the footer; related products on product pages | **Done.** A "Product categories" list with all 15 links is on every page (and in the home footer). Each product links to its category (all 70, including the 14 that only had the old category code) and to 4 related products, spread evenly so no product is left out. Pages with 2 or fewer links in: 0 of 15 categories (was 12) and 1 of 70 products (was 13). |
| 5 | Replace file-style alt text with plain descriptions | **Done in the template.** Product, related and featured images use a plain description (product name and category) whenever the stored alt looks like a file name or a short lowercase label such as "t bar". Rewriting the stored alt texts themselves is not part of this change. |
| – | Duplicate title: category and product "Sheet Pile" | Left for the titles and descriptions spreadsheet (Day 3), as the list says. |

## What you do to finish tracking (from the Tracking Setup guide)

The code for steps 2–4 of the guide is done. What is left is yours:

1. **Add the DNS record in Vercel** so Google can confirm Primegen owns the domain: Vercel → Domains → primegentradingcorporation.com → DNS Records → add a **TXT** record, name `@`, value as written in the guide (`google-site-verification=…`), TTL default. Don't change or delete existing records. Keep it permanently.
2. **Deploy.** Tracking turns on automatically on the live site (Vercel "production"); it never runs on a local server or a preview deployment.
3. **Check it in 2 minutes** (the guide's list): view the live homepage's page source and find `GTM-P7BMS95G`; on a phone tap the number (dialer opens with 0947 150 5272), tap Viber (chat opens with the same number), tap "Request a quote" (goes to /quote).
4. **Tell Penn it is live** (Messenger group). They verify Search Console and confirm visits and the three events in Google Analytics and PostHog, then add the owner account.

How steps 2–4 of the guide were built (same IDs, same event names, same `location` values):

- **Google tag** (step 2): the two `<Script>` tags exactly as Google provides them, directly in the public website's layout (`src/app/(frontend)/layout.tsx`). The admin has its own layout, so it is never tracked.
- **PostHog** (step 3): `src/instrumentation-client.ts` with the project token and `https://us.i.posthog.com`, `defaults: "2025-05-24"`. (The project keeps its code in `src/`, so the file lives there, not in the very top folder.)
- **Click events** (step 4): `src/lib/track.ts` is the shared helper from the guide. Every call, Viber and quote button calls it from its `onClick` (header, footer, home hero, product pages, About, 404 page, mobile bar), with `location` set to where it sits: `header`, `footer`, `home`, `product_page`, `about`, `mobile_bar`, `floating_button`, `not_found`. Buttons in server-rendered pages use `src/components/TrackedLink.tsx`, which does the same thing.

Two safeguards added on top of the guide, so testing never pollutes the real numbers and the staff portal is never recorded:

- `instrumentation-client.ts` runs on every page of the app, so it does nothing in the admin areas (`/admin-dashboard`, `/admin`, `/admin-login`) and only starts PostHog on the live domain.
- The Google tag is included only in a production build, never in `next dev` or a Vercel preview deployment.

Tested with throwaway IDs: every one of the 14 buttons sends the right event and location, nothing is sent from the admin pages, and unrelated links send nothing. The real IDs are untested until deploy, so use the 2-minute check above and Google Analytics Realtime.

In the live page source, `GTM-P7BMS95G` shows up twice (once as a preload hint in the page head, once in Next.js's own script list). That is still a single load of the tag.

## Decisions and notes

1. **Phone number.** 0947 150 5272 is used for website leads only. It replaces the two old mobile numbers on the website. The documents the system produces (quotations, supplier POs, delivery tracking) keep their own numbers, by decision.
2. **Viber.** The Viber button opens a chat with the new main number. Confirm that number is on Viber.
3. **Hours.** Monday to Friday, 8:00 AM to 5:00 PM, shown on the footer and About page and in the business markup. Keep the Google Business Profile hours the same.
4. **Privacy notice.** Analytics collects visit data. Check that your privacy policy covers it.
5. **About page phone.** The About page uses the single website number; the admin's About Page phone field is no longer used.
