# Primegen site audit (Penn, Dec 8): summary and pending

Source: "Primegen Site Audit: Fixes for Ken". Website only. Status as of Dec 12, 2026.

**Ready to deploy** means built and tested on a test build with the live data, not yet on the live site. **Done** means already true on the live site.

## Summary

Penn's audit found the site technically sound: all 91 sitemap pages load, no broken links, no wrong canonicals, alt text on every image. What needed fixing was content structure: products filed in the wrong categories, two empty category pages (Google flagged Pipes as a soft 404), an old domain that shows an error page, and a duplicate "Sheet Pile" title.

The website side of every code item is built and tested, and the database is ready for the new product fields. What remains is the deploy, data entry in Payload by the admin, the old-domain forward and five decisions.

## Audit items

| # | Item | What was done | Status |
|---|---|---|---|
| 1.1 | Products in the wrong or two categories | A product now shows under **one** category only: the one it is linked to. This removes Multi-rib from Stainless and Steeldeck from Steel Plates. The 13 products still to be moved are listed below. | Website: ready to deploy. Data: pending (Admin task) |
| 1.2 | Empty category pages (Pipes, Power Tools) | A category with no products returns a real 404 and is left out of the sitemap, the footer category list and the home page. Pipes, Power Tools and Stainless are empty today; each comes back by itself once it has products. | Ready to deploy |
| 2.1 | Forward the old domain `primegentradingcorp.com` | Nothing in the website can do this. The domain's DNS is at GoDaddy and it does not reach our site. | Pending (Admin task, needs the GoDaddy login) |
| 2.2 | Duplicate title "Sheet Pile" | Category titles now read "Sheet Pile Products \| Primegen Trading Corporation". All 15 fit the title length. One setting in the code. | Ready to deploy |
| 2.3 | Sitemap `lastmod` | All 70 products and 15 categories already have it (85 of 91 pages; only the 6 main pages have none). | Done |
| 2.4 | Consistent product title format | Already one setting in the code, so the final format can be changed in one place. Nothing changed, as asked. | Done |

**Test result for 1.1 and 1.2:** 12 category pages show the right product counts, the 3 empty ones return 404, the sitemap has 88 pages (was 91), and none of the 88 pages links to a hidden category. After the 13 moves, with Power Tools still empty, the sitemap will have 90.

## Product page update (coming next)

Penn asked which fields exist in Payload. Existing: name, description, Material, Typical uses, and a weight-calculator link field (empty on all products). Everything else below is new, built as Payload fields under Products, and tested on a copy of the live data structure: saved and read back, and the product page shows each block only when it is filled in.

| Penn's request | Payload field | Status |
|---|---|---|
| Size and spec table (size, thickness or schedule, length, weight, optional "starts at" price) | **Sizes & specs table** (size, grade, thickness or schedule, length, weight, starts at, note). Only the columns that have data appear. | Built and tested; database step done, ready to deploy |
| Common uses | Existing **Usage** field (shown as "Typical uses", filled on 67 products) | Done |
| FAQs, 3 to 4 Q&As, with FAQ markup | **Questions and answers** (up to 8). Shown on the page and published as FAQ markup. | Built and tested; database step done, ready to deploy |
| Custom SEO title and description per page | **Search results (SEO)**: page title (up to 60 characters) and description (up to 155). Empty means the automatic one. | Built and tested; database step done, ready to deploy |
| Link to the Weight Calculator on steel products | A link on steel bars, steel plates, beams, pipes, stainless and any product that already has a calculator. No Payload field needed. | Built and tested; ready to deploy |
| (Also added) | **Minimum order** and **Delivery note** (replaces the standard delivery sentence for that product) | Built and tested; database step done, ready to deploy |

## Pending

### Release order

1. **Database step: done (Dec 12).** After a full backup, `scripts/sql/add-product-page-fields.sql` was run on the live database: 2 new tables and 4 new empty columns, nothing existing changed. Row counts were the same before and after (70 products, 15 categories, 478 media) and the live site kept working. The new fields can now be deployed.
2. **Admin moves the 13 products** in Payload (table below). Do this before the category change goes live. If the website goes live first, Pipes and Stainless return 404 until the moves are done.
3. **Deploy the website.**
4. **Penn clicks Validate fix** in Search Console for Pipes.
5. **Admin fills in product details** in Payload, starting with Penn's 5 test products.

### Category moves (Payload)

Only the new category field can be changed; the old list has no Pipes or Roofings option. A product has one category, so these are moves, not additions.

| Products | Move to | Who |
|---|---|---|
| `gi-pipe-s20`, `gi-pipe-s40`, `gi-pipe-s80`, `bi-pipe-s20`, `bi-pipe-s40`, `bi-pipe-s80` (6) | Pipes | Admin task |
| `stainless-round-tube`, `stainless-square-tube`, `stainless-steel-sheet` (3) | Stainless | Admin task |
| `aluma-beam` | Beams | Admin task |
| `anchor-bolt`, `stud-bolts`, `u-bolts` (3) | Bolts & Fasteners (also leaves Steel Fabrication, see question 3) | Admin task |

After the moves: Steel Bars goes from 20 to 11 products, Pipes from 0 to 6, Stainless from 0 to 3.

### Old domain forward (2.1)

`https://primegentradingcorp.com` and the `www` version return 404 (A record `160.153.0.5`, nameservers at GoDaddy). Set a 301 forward of both to `https://www.primegentradingcorporation.com`, with GoDaddy forwarding or by adding the domain to the Vercel project as a redirect domain. Do not touch the mail records (`mailstore1.secureserver.net`, `smtp.secureserver.net`, SPF, DKIM). After the change, check that the domain redirects and that a test email to sales@primegentradingcorp.com still arrives. Needs the GoDaddy login (question 5). **Admin task.**

### Decisions needed (admin)

| # | Question | Note | Who |
|---|---|---|---|
| 1 | Power Tools: add products, or keep it hidden? | Hidden automatically while empty | Admin task |
| 2 | Steeldeck is in Roofings and Steel Plates: keep which? | One category only; it is linked to Roofings today | Admin task |
| 3 | Anchor, stud and U-bolts: Bolts & Fasteners only, or also Steel Fabrication? | One category only | Admin task |
| 4 | Category texts list products the site does not have (Copper: wires, fittings; Electrical: conduits, cables; Bolts: J-bolts, hex bolts, washers; Beams: wide flange; Pipe Fittings: reducers; Steel Bars: rectangular tubes). Add the products or trim the texts? | Text is edited in Payload | Admin task |
| 5 | Who has the GoDaddy login for primegentradingcorp.com? | Blocks the domain forward | Admin task |

### Product details to fill in (after the fields are live)

Sizes and specs, minimum order, questions and answers, and optional search title and description, product by product in Payload. Penn plans a test update of 5 product pages once the content decisions above are confirmed. Which 5 products is still to be agreed. **Admin task.**
