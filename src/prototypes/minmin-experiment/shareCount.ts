/**
 * Mock share counts — there's no public signal for this. Each article gets one
 * random count per page load: 80% have none, the rest 1–5000. The count is
 * kept for the rest of the load, so switching arms shows the same number.
 */
const ZERO_SHARE_RATE = 0.8
const MAX_SHARES = 5000

/** Articles pinned to 0 shares ("Share first"), by title on any wiki. */
const ALWAYS_ZERO = new Set(['Johann Sebastian Bach'])

const counts = new Map<string, number>()

export function shareCountFor(lang: string, title: string): number {
  const key = `${lang}:${title}`
  let count = counts.get(key)
  if (count === undefined) {
    if (ALWAYS_ZERO.has(title) || Math.random() < ZERO_SHARE_RATE) count = 0
    else count = 1 + Math.floor(Math.random() * MAX_SHARES)
    counts.set(key, count)
  }
  return count
}

/**
 * Short count like YouTube's: 999, 1k, 1.2k, 4.9k. Truncates rather than
 * rounds, so 1,999 reads 1.9k. Other languages get their own compact form
 * from Intl (e.g. de "1234", fr "1,2 k").
 */
export function formatShareCount(n: number, lang: string): string {
  const options: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
    roundingMode: 'trunc',
  } as Intl.NumberFormatOptions
  let text: string
  try {
    text = new Intl.NumberFormat(lang, options).format(n)
  } catch {
    text = new Intl.NumberFormat('en', options).format(n)
  }
  return lang === 'en' ? text.replace(/K$/, 'k') : text
}
