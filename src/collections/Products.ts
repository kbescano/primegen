import type { Access, CollectionConfig } from 'payload'

// Same rule as Categories: only the admin and marketing roles may change products or
// open their version history. (Reading products stays public, for the website.)
// Without a rule, Payload lets ANY logged-in account write, including the plain staff
// "user" role, which cannot open the admin but could still call the API.
const isAdminOrMarketing: Access = ({ req }) =>
  Boolean(req.user && (req.user.role === 'admin' || req.user.role === 'marketing'))

// Turns "Base Plate" into "base-plate". Strips anything that isn't a
// letter/number/space/hyphen first, so names with special characters
// (e.g. "G.I. Pipe") still produce a clean slug.
function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'unit', 'inStock'],
    group: 'Content',
  },
  access: {
    read: () => true,
    create: isAdminOrMarketing,
    update: isAdminOrMarketing, // also what restoring an old version needs
    delete: isAdminOrMarketing,
    // A product's "Versions" tab (and /api/products/versions). Never the public, even
    // though the products themselves are public.
    readVersions: isAdminOrMarketing,
  },
  // Version history: every save in the admin keeps a copy, so an edit (a wrong
  // price, a deleted size row, a changed category) can be compared and restored from
  // the product's "Versions" tab. Saved as it was, no draft/publish step: edits go
  // live on save exactly as before. Keeps the latest 50 versions per product.
  // Needs the tables in scripts/sql/add-products-versions.sql in the database first.
  versions: {
    maxPerDoc: 50,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        // Only auto-generate once, on create, or if the slug field is
        // ever cleared out manually -- otherwise leave an existing slug
        // alone so editing a product's name later doesn't silently break
        // every link/bookmark/indexed search result pointing at the old
        // slug.
        if ((operation === 'create' || !data.slug) && data.name) {
          const base = slugify(data.name)
          let candidate = base
          let suffix = 2

          // Guard against duplicate slugs (e.g. two products both named
          // "Anchor Bolts" in different categories) by appending -2, -3,
          // etc. until unique.
          while (true) {
            const existing = await req.payload.find({
              collection: 'products',
              where: {
                and: [
                  { slug: { equals: candidate } },
                  ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
                ],
              },
              limit: 1,
            })
            if (existing.docs.length === 0) break
            candidate = `${base}-${suffix}`
            suffix++
          }

          data.slug = candidate
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      admin: {
        description:
          'Auto-generated from the product name (e.g. "Base Plate" -> "base-plate"). Used in the public product URL. Editable, but changing it will change the URL.',
      },
    },
    { name: 'photo', type: 'upload', relationTo: 'media', required: false },
    {
      name: 'category',
      type: 'select',
      required: true,
       options: [
       { label: 'Bolts & Fasteners', value: 'bolts-fasteners' },
       { label: 'Steel Plates', value: 'steel-plates' },
       { label: 'Sheet Pile', value: 'sheet-pile' },
       { label: 'Steel Bars & Tubing', value: 'steel-bars' },
       { label: 'Beams', value: 'beams' },
       { label: 'Black Iron', value: 'black-iron' },
       { label: 'Galvanized Iron', value: 'galvanized-iron' },
       { label: 'Copper', value: 'copper' },
       { label: 'Stainless', value: 'stainless' },
       { label: 'Pipe Fittings', value: 'pipe-fittings' },
       { label: 'Fence & Wire', value: 'fence-wire' },
       { label: 'PPE', value: 'ppe' },
       { label: 'Electrical & Cabling', value: 'electrical-cabling' },
       { label: 'Steel Fabrication', value: 'steel-fabrication' },
  ],
    },
    {
      name: 'unit',
      type: 'select',
      required: true,
      defaultValue: 'piece',
      options: [
        { label: 'per piece', value: 'piece' },
        { label: 'per bag', value: 'bag' },
        { label: 'per kg', value: 'kg' },
        { label: 'per sack', value: 'sack' },
        { label: 'per cubic meter', value: 'cbm' },
        { label: 'per sq. meter', value: 'sqm' },
        { label: 'per linear meter', value: 'lm' },
        { label: 'per length/bar', value: 'length' },
        { label: 'per set', value: 'set' },
      ],
    },
    { name: 'description', type: 'textarea' },
    { name: 'material', type: 'text'},
    { name: 'usage', type: 'text'},
    { name: 'inStock', type: 'checkbox', defaultValue: true, label: 'In stock / available' },
    { name: 'featured', type: 'checkbox', defaultValue: false, label: 'Show in homepage highlights' },
    {
      name: 'weightCalcProduct',
      type: 'relationship',
      relationTo: 'weight-calc-products',
      required: false,
      admin: { description: 'Optional: link a weight calculator shape/formula for this material\'s detail page' },
    },
    {
  name: 'categoryRef',
  type: 'relationship',
  relationTo: 'categories',
  admin: { description: 'New category relationship. Migrating away from the old category select field.' },
},
    // ---- Product page details (shown on the public product page) ----------------
    // Everything below is optional. A block appears on the page only when it is
    // filled in, so leave anything you are not sure about empty. (Material and
    // Typical uses are the "material" and "usage" fields above.)
    {
      type: 'collapsible',
      label: 'Product page details',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'sizesAndGrades',
          label: 'Sizes & specs table',
          type: 'array',
          labels: { singular: 'Size', plural: 'Sizes' },
          admin: {
            description:
              'One row per size. Only the columns you fill in appear on the page. Do not publish sizes that have not been checked.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'size', label: 'Size', type: 'text', required: true, admin: { description: 'e.g. 10mm x 6m' } },
                { name: 'grade', label: 'Grade or standard', type: 'text', admin: { description: 'e.g. Grade 40' } },
                { name: 'thickness', label: 'Thickness or schedule', type: 'text', admin: { description: 'e.g. 3mm or Sch 40' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'length', label: 'Length', type: 'text', admin: { description: 'e.g. 6m' } },
                { name: 'weight', label: 'Weight', type: 'text', admin: { description: 'e.g. 7.4 kg per piece' } },
                { name: 'startsAt', label: 'Starts at (price)', type: 'text', admin: { description: 'Optional, e.g. P450' } },
              ],
            },
            { name: 'note', label: 'Note', type: 'text', admin: { description: 'e.g. Also in 9m' } },
          ],
        },
        {
          name: 'minimumOrder',
          label: 'Minimum order',
          type: 'text',
          admin: { description: 'e.g. 1 bundle' },
        },
        {
          name: 'deliveryNote',
          label: 'Delivery note',
          type: 'textarea',
          admin: {
            description:
              'Optional. Replaces the standard delivery sentence for this product only, e.g. "Delivered to your site in Cavite, Laguna and Metro Manila."',
          },
        },
        {
          name: 'faqs',
          label: 'Questions and answers',
          type: 'array',
          labels: { singular: 'Question', plural: 'Questions' },
          maxRows: 8,
          admin: {
            description:
              '3 to 4 real questions buyers ask about this product. They appear on the page and are published to Google as FAQ markup.',
          },
          fields: [
            { name: 'question', label: 'Question', type: 'text', required: true },
            { name: 'answer', label: 'Answer', type: 'textarea', required: true },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Search results (SEO)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'seoTitle',
          label: 'Page title for Google',
          type: 'text',
          maxLength: 60,
          admin: {
            description:
              'Optional. Leave empty to use the automatic title (product name and category). Up to 60 characters. "| Primegen Trading Corporation" is added at the end when it fits.',
          },
        },
        {
          name: 'seoDescription',
          label: 'Description for Google',
          type: 'textarea',
          maxLength: 155,
          admin: {
            description:
              'Optional. Leave empty to use the product description. Up to 155 characters; Google cuts off anything longer.',
          },
        },
      ],
    },
  ],
}