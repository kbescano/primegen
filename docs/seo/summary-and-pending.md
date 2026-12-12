# Primegen website SEO: summary of changes and what is pending

Website only (the public site, primegentradingcorporation.com). Status as of Dec 12, 2026. Everything under "Changes" is **live** and was checked on the live site, except the section marked **Ready to deploy**, which is built and tested but goes live on the next deploy.

## Changes

### Search listings (SEO)
- Every page has its own page title (kept within the length Google shows) and a description of the right length: 70 products, 15 categories and the main pages.
- Product page titles no longer show raw category codes (e.g. "steel-fabrication"). Descriptions that were too long are trimmed; too-thin ones fall back to a proper sentence.
- Share previews (Facebook, WhatsApp, Viber) now include the page name, site name, address and an image (the product photo, or the logo).
- The sitemap has 91 pages, all working, with real "last updated" dates on all 70 products and 15 categories (the 6 main pages have none). No broken links (checked 201).
- Product page titles come from one setting in the code, so the final format from the copy update can be changed in one place.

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

### Site audit fixes (Penn, Dec 8): ready to deploy
Built and tested on a test build against the live data. These go live on the next deploy (see the order under Pending).

| Audit item | What was done |
|---|---|
| 1.1 Products in the wrong or two categories | A product now shows under **one** category only: the one it is linked to. The old category field is used only when a product has no link. This takes Multi-rib out of Stainless and Steeldeck out of Steel Plates. The 13 products still to be moved are listed under Pending. |
| 1.2 Empty category pages (Pipes: soft 404 flagged by Google on Dec 3) | A category with no products returns a real 404 and is left out of the sitemap, the footer category list and the home page. Pipes, Power Tools and Stainless are empty today; each comes back by itself once it has products. |
| 2.2 Duplicate title "Sheet Pile" | Category titles now read "Sheet Pile Products \| Primegen Trading Corporation" (all 15 fit the title length). One setting in the code for every category. |
| 2.3 Sitemap `lastmod` | Already live: all 70 products and 15 categories have it. |
| 2.4 Product title format | Already one setting in the code. Nothing changed, as asked. |

Test result: 12 category pages show the right product counts, the 3 empty ones return 404, the sitemap has 88 pages (was 91) and none of the 88 pages links to a hidden category. With the 13 moves done and Power Tools still empty, the sitemap will have 90.

## Pending

### Site audit: what is left (Penn, Dec 8)
**Order matters.** 1) The admin makes the category moves in Payload. 2) The website is deployed. 3) Penn clicks **Validate fix** in Search Console for Pipes. If the website is deployed first, Pipes and Stainless return 404 until the moves are done.

**Category moves (Payload).** Only the new category field can be changed. The old list has no Pipes or Roofings option. A product has one category, so these are moves, not additions.

| Products | Move to | Who |
|---|---|---|
| `gi-pipe-s20`, `gi-pipe-s40`, `gi-pipe-s80`, `bi-pipe-s20`, `bi-pipe-s40`, `bi-pipe-s80` (6) | Pipes | Admin task |
| `stainless-round-tube`, `stainless-square-tube`, `stainless-steel-sheet` (3) | Stainless | Admin task |
| `aluma-beam` | Beams | Admin task |
| `anchor-bolt`, `stud-bolts`, `u-bolts` (3) | Bolts & Fasteners (also leaves Steel Fabrication, see question 3) | Admin task |

After the moves: Steel Bars goes from 20 to 11 products, Pipes from 0 to 6, Stainless from 0 to 3.

**Old domain `primegentradingcorp.com`.** Still returns 404 (its DNS is at GoDaddy). Set a 301 forward of the root and `www` to `https://www.primegentradingcorporation.com`. Do not touch the mail records (MX, SPF, DKIM). After the change, check that the domain redirects and a test email to sales@primegentradingcorp.com still arrives. Needs the GoDaddy login (question 5). Admin task.

**Decisions needed (admin)**

| # | Question | Note | Who |
|---|---|---|---|
| 1 | Power Tools: add products, or keep it hidden? | Hidden automatically while empty | Admin task |
| 2 | Steeldeck is in Roofings and Steel Plates: keep which? | One category only; it is linked to Roofings today | Admin task |
| 3 | Anchor, stud and U-bolts: Bolts & Fasteners only, or also Steel Fabrication? | One category only | Admin task |
| 4 | Category texts list products the site does not have (Copper: wires, fittings; Electrical: conduits, cables; Bolts: J-bolts, hex bolts, washers; Beams: wide flange; Pipe Fittings: reducers; Steel Bars: rectangular tubes). Add the products or trim the texts? | Text is edited in Payload | Admin task |
| 5 | Who has the GoDaddy login for primegentradingcorp.com? | Blocks the domain forward | Admin task |

### Product page update (coming next, Penn)
Penn plans a test update of 5 product pages. The fields are now built as Payload fields under Products and tested on a copy of the live data structure. Full detail is in `site-audit-summary-and-pending`.

| Need | Status |
|---|---|
| Common uses | Done ("Typical uses", filled on 67 products) |
| Sizes & specs table (size, grade, thickness or schedule, length, weight, starts at, note) | Built and tested; database step done, ready to deploy |
| Minimum order, delivery note | Built and tested; database step done, ready to deploy |
| Questions and answers, with FAQ markup | Built and tested; database step done, ready to deploy |
| Per-product SEO title and description | Built and tested; database step done, ready to deploy |
| Link to the Weight Calculator on steel products | Built |

**Database step: done (Dec 12).** After a full backup, `scripts/sql/add-product-page-fields.sql` was run on the live database (2 new tables and 4 new empty columns, nothing existing changed). The new fields can now be deployed.

### Product details to fill in: pending admin task
After the fields are live, the admin enters them per product in Payload (Products > "Product page details"). A block appears on a product's page as soon as that product has a value. Right now no product has one, so none shows yet.

| Field in Payload | Where it shows | Example | Status |
|---|---|---|---|
| Sizes & specs table | "Sizes & specs" table (only the columns that have data) | `10mm x 6m`, Grade 40, `3.7 kg per piece` | **Pending admin task** |
| Minimum order | "Minimum order" row | `1 bundle` | **Pending admin task** |
| Delivery note | Replaces the standard delivery sentence for that product | `Delivered to your site in Cavite, Laguna and Metro Manila.` | **Pending admin task** (optional: the standard sentence already shows) |

### Other pending (website)
| Item | Who |
|---|---|
| Post "tracking is live" in the Messenger group | Admin task |
| Verify Search Console, Analytics and PostHog, and confirm the three events | Penn |
| Check on a phone: tap the number (dialer opens), tap Viber (chat opens), tap "Request a quote" (goes to /quote) | Admin task |
| 21 products have descriptions under 50 characters; 3 products have no "uses" text (Anchor Bolt, Steel Grating, Stud Bolts) | Admin task |
| Mention analytics in the privacy policy; keep Google Business Profile hours at Monday to Friday, 8 AM to 5 PM | Admin task |
| Optional: add the Google Maps listing link to the business markup | Admin task |
| 30-minute walkthrough | Penn |
