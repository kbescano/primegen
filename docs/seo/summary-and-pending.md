# Primegen website SEO: summary of changes and what is pending

Website only (the public site, primegentradingcorporation.com). Status as of Dec 7, 2026, after the final deploy. Everything under "Changes" is **live** and was checked on the live site.

## Changes

### Search listings (SEO)
- Every page has its own page title (kept within the length Google shows) and a description of the right length: 70 products, 15 categories and the main pages.
- Product page titles no longer show raw category codes (e.g. "steel-fabrication"). Descriptions that were too long are trimmed; too-thin ones fall back to a proper sentence.
- Share previews (Facebook, WhatsApp, Viber) now include the page name, site name, address and an image (the product photo, or the logo).
- The sitemap has 91 pages, all working, with real "last updated" dates on products and categories. No broken links (checked 201).

### Product pages (70)
- The product name, description and details were typed in by an animation, so search engines saw almost nothing. They now get the full text: a median of 1,307 characters per page (was 454).
- New blocks: **Material** (24 products), **Typical uses** (67 products), **Delivery information** (all 70).
- Breadcrumbs (Home / Products / Category / Product), visible and in the search markup, on all 70 products and 15 categories. All 70 products link to their category.
- Each product links to 4 related products, spread evenly so no product is left out. Pages with 2 or fewer links in: 1 of 70 (was 13).
- Search markup: business (address, phone, opening hours Monday to Friday 8 AM to 5 PM, Facebook page), product, FAQ (About page), breadcrumbs. An invalid field was removed from the product markup.

### Contact
- One number on the whole website: **0947 150 5272** (website leads only). All 91 pages updated: header, footer, About (the About link now dials), 404 page, and the business markup (`+63 947 150 5272`). Printed quotations, POs and delivery documents keep their own numbers.
- A fixed **Call** and **Viber** bar on phones, on every page. The Viber button is live.
- Business hours shown in the footer and on the About page.

### Tracking (built to the Primegen Tracking Setup guide)
- Google tag `GTM-P7BMS95G` (Google Analytics) and PostHog are installed on the live website only. The Search Console DNS record is in place and verified on Google's DNS.
- Every call, Viber and quote button sends `call_click`, `viber_click` or `quote_click`, with where it sits (header, footer, home, product_page, about, mobile_bar, ...).

### Clean-up list (Penn, Dec 5)
| # | Item | Result |
|---|---|---|
| 1 | New number, Call/Viber buttons | 0 of 91 pages show an old number |
| 2 | Image sizes | 0 of 397 images over 200 KB (was 4 on the live site, 9 on the list); total 19.4 MB (was 22.6) |
| 3 | Delivery filter pages | All 40 name `/deliveries` as the main page |
| 4 | Category links, related products | Category list on every page; 0 of 15 categories with 2 or fewer links in (was 12) |
| 5 | File-style alt text | None left |

## Pending

### Product details: fields added, pending admin task
The product page can already show these three details. They are **added on the website**, and each appears on a product's page as soon as that product has a value. Right now no product has one, so none shows yet.

| Field | Where it shows | Example | Status |
|---|---|---|---|
| `sizes_and_grades` | "Sizes & grades" table | `10mm x 6m \| Grade 33; 12mm x 6m \| Grade 40 \| Also in 9m` (size \| grade \| note, separated by `;`) | **Pending admin task** |
| `minimum_order` | "Minimum order" row | `1 bundle` | **Pending admin task** |
| `delivery_note` | Replaces the standard delivery sentence for that product | `Delivered to your site in Cavite, Laguna and Metro Manila.` | **Pending admin task** (optional: the standard sentence already shows) |

### Other pending (website)
| Item | Who |
|---|---|
| Post "tracking is live" in the Messenger group | Admin task |
| Verify Search Console, Analytics and PostHog, and confirm the three events | Penn |
| 21 products have descriptions under 50 characters; 3 products have no "uses" text (Anchor Bolt, Steel Grating, Stud Bolts) | Admin task |
| Mention analytics in the privacy policy; keep Google Business Profile hours at Monday to Friday, 8 AM to 5 PM | Admin task |
| Optional: add the Google Maps listing link to the business markup | Admin task |
| 30-minute walkthrough | Penn |
