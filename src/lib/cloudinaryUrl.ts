// Stored Cloudinary URLs are untransformed (plain .jpg/.png as uploaded),
// so browsers never get offered a next-gen format. Cloudinary supports
// inserting transformation params directly into the URL path --
// f_auto negotiates WebP/AVIF/etc. per-browser, q_auto picks a sensible
// compression level -- entirely on Cloudinary's own CDN, so this never
// touches Vercel's (separately metered, previously-capped) Image
// Optimization. Next's own <Image> optimizer is already off site-wide
// (see next.config.js), so this is the only place that lever exists.
// `width` additionally caps the delivered pixel width (c_limit never upscales),
// so a card that displays at ~500px doesn't download a multi-megapixel original.
// Source photos that are unusually heavy for their size (fine mesh and wire on a
// transparent background barely compress) get a smaller width cap, so they stay
// under ~200 KB on every page. Keyed by the Cloudinary file name (without the
// extension). Remove an entry once a lighter version of that photo is uploaded in
// Payload.
const HEAVY_SOURCES: Record<string, number> = {
  rsirpyurizbupxsqebcy: 600, // Gabion Wire Mesh: 655 KB at 1200px, 189 KB at 600px
}

export function cloudinaryOptimized(
  url: string | null | undefined,
  width?: number,
  // 'q_auto:eco' trades a little quality for a lot of weight -- used for the catalog
  // photos (cards and the product gallery).
  quality: 'q_auto' | 'q_auto:eco' = 'q_auto',
): string | undefined {
  if (!url) return undefined
  const marker = '/upload/'
  const i = url.indexOf(marker)
  if (!url.includes('res.cloudinary.com') || i === -1) return url
  // Already has a transformation segment (e.g. re-processed elsewhere) --
  // don't stack a second one.
  const afterUpload = url.slice(i + marker.length)
  if (/^[a-z]_[^/]+\//.test(afterUpload)) return url
  const publicId = afterUpload.split('/').pop()?.replace(/\.[a-z0-9]+$/i, '') || ''
  const cap = width && HEAVY_SOURCES[publicId] ? Math.min(width, HEAVY_SOURCES[publicId]) : width
  const params = cap ? `f_auto,${quality},w_${cap},c_limit` : `f_auto,${quality}`
  return `${url.slice(0, i + marker.length)}${params}/${afterUpload}`
}
