// Which products a product page links to as "related".
//
// The old rule showed the same first eight products of the category on every page
// of that category, so those few collected all the links and the rest (Deformed Bar,
// Angle Bar, ...) were barely linked from anywhere. Now each product links to the
// next few products in its category, in name order, wrapping round at the end:
// every product in a category then receives exactly the same number of links.
// When a category is too small, the list is topped up from the whole catalogue
// the same way, so a page always has `count` related links.

export function pickRelated<T extends { id: string | number }>(
  family: T[],
  everyone: T[],
  currentId: string | number,
  count = 4,
): T[] {
  const same = (a: string | number, b: string | number) => String(a) === String(b)
  const seen = new Set<string>([String(currentId)])

  const take = (list: T[]): T[] => {
    const out: T[] = []
    const at = list.findIndex((x) => same(x.id, currentId))
    for (let step = 1; step <= list.length && out.length < count; step++) {
      const candidate = list[(at + step) % list.length]
      if (!seen.has(String(candidate.id))) {
        seen.add(String(candidate.id))
        out.push(candidate)
      }
    }
    return out
  }

  const picked = take(family)
  if (picked.length < count) picked.push(...take(everyone).slice(0, count - picked.length))
  return picked
}
