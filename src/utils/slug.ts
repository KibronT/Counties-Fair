/** Convert any string into a URL-safe slug ("Prince George's County" -> "prince-georges-county"). */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** Ensure a slug is unique within a set, appending -2, -3, ... when needed. */
export function uniqueSlug(base: string, taken: Set<string>): string {
  let candidate = base || 'organization'
  let n = 2
  while (taken.has(candidate)) {
    candidate = `${base}-${n}`
    n += 1
  }
  taken.add(candidate)
  return candidate
}
