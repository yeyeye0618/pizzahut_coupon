import type { Coupon } from './supabase'
import type { CouponQuery, SortMode } from './coupon-query'
import { normalizeTags } from './coupon-utils'
import { facetCounts, matchesFacets, type FacetCount } from './facets'
import { TAG_SLUGS, TAGS_BY_SLUG } from './tag-slugs'

export const PAGE_SIZE = 48

function matchesKeyword(coupon: Coupon, keyword: string): boolean {
  if (!keyword) return true
  const key = keyword.toLowerCase()
  return (
    coupon.coupon_num.toLowerCase().includes(key) ||
    (coupon.name ?? '').toLowerCase().includes(key) ||
    (coupon.description ?? '').toLowerCase().includes(key) ||
    normalizeTags(coupon.tags).some((tag) => tag.toLowerCase().includes(key))
  )
}

export function filterCoupons(coupons: Coupon[], query: CouponQuery): Coupon[] {
  const favs = query.fav ? new Set(query.fav) : null
  return coupons.filter(
    (coupon) =>
      (!favs || favs.has(coupon.coupon_num)) &&
      matchesKeyword(coupon, query.q) &&
      matchesFacets(coupon, query.tags)
  )
}

export function sortCoupons(coupons: Coupon[], sort: SortMode): Coupon[] {
  if (sort === 'discount') return sortByDiscount(coupons)
  return coupons.toSorted((a, b) => {
    // Coupons without a price sort last in both directions rather than
    // pretending to be the cheapest or the most expensive.
    const priceA = a.price ?? Number.POSITIVE_INFINITY
    const priceB = b.price ?? Number.POSITIVE_INFINITY
    if (priceA !== priceB) {
      if (!Number.isFinite(priceA)) return 1
      if (!Number.isFinite(priceB)) return -1
      return sort === 'price-desc' ? priceB - priceA : priceA - priceB
    }
    return a.coupon_num.localeCompare(b.coupon_num, 'zh-Hant')
  })
}

/**
 * Deepest discount first: the lowest price / 最高價值 ratio (2.5折 before 9折).
 * Coupons with no 最高價值 can't be compared, so they follow, cheapest first.
 */
function sortByDiscount(coupons: Coupon[]): Coupon[] {
  const ratio = (c: Coupon) => priceRatio(c) ?? Number.POSITIVE_INFINITY
  const byPrice = sortCoupons(coupons, 'price-asc')
  const rank = new Map(byPrice.map((c, i) => [c.coupon_num, i]))
  return byPrice.sort(
    (a, b) => ratio(a) - ratio(b) || rank.get(a.coupon_num)! - rank.get(b.coupon_num)!
  )
}

export type CouponPage = {
  items: Coupon[]
  total: number
  page: number
  pageCount: number
}

export function pageCountOf(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE))
}

/** Pages 2..N as route params: page 1 always has an address without a number. */
export function numberedPages(total: number): string[] {
  return Array.from({ length: pageCountOf(total) - 1 }, (_, i) => String(i + 2))
}

export function paginate(coupons: Coupon[], page: number): CouponPage {
  const pageCount = pageCountOf(coupons.length)
  const current = Math.min(page, pageCount)
  const start = (current - 1) * PAGE_SIZE
  return {
    items: coupons.slice(start, start + PAGE_SIZE),
    total: coupons.length,
    page: current,
    pageCount,
  }
}

// ---------- tag landing pages ----------

/**
 * A tag gets its own indexable page only with at least this many coupons; a
 * page listing one coupon is thin content, not a landing page.
 */
const MIN_TAG_PAGE_COUPONS = 3

/** The tag a /tag/<slug> URL names, or null. */
export function tagFromSlug(slug: string): string | null {
  return TAGS_BY_SLUG.get(slug) ?? null
}

/** /tag/6-inch, /tag/6-inch/2 … Page 1 never carries a number, so it has one URL. */
export function tagHref(tag: string, page = 1): string {
  const base = `/tag/${TAG_SLUGS[tag] ?? encodeURIComponent(tag)}`
  return page > 1 ? `${base}/${page}` : base
}

/** Filters (lib/facets.ts) that have a landing page: sizes, then contents. */
export function landingTags(coupons: Coupon[]): FacetCount[] {
  const { size, content } = facetCounts(coupons)
  return [...size, ...content].filter(
    ({ tag, count }) => count >= MIN_TAG_PAGE_COUPONS && tag in TAG_SLUGS
  )
}

export function couponsWithTag(coupons: Coupon[], tag: string): Coupon[] {
  return sortCoupons(
    coupons.filter((coupon) => matchesFacets(coupon, [tag])),
    'price-asc'
  )
}

export function lowestPrice(coupons: Coupon[]): number | null {
  const prices = coupons.map((c) => c.price).filter((p): p is number => p != null)
  return prices.length ? Math.min(...prices) : null
}

// ---------- deal value ----------

type Priced = Pick<Coupon, 'price' | 'original_price'>

/** price / 最高價值, or null when either is missing or the "deal" is not cheaper. */
export function priceRatio({ price, original_price: value }: Priced): number | null {
  return price != null && value != null && value > 0 && price < value ? price / value : null
}

/**
 * Price as a fraction of the stated 最高價值, in the 折 notation people read
 * at a glance: 399 / 861 -> 4.6. 最高價值 is the most the bundle could be
 * worth, so this is the best case, not a guaranteed saving.
 */
export function discountOf(coupon: Priced): number | null {
  const ratio = priceRatio(coupon)
  if (ratio === null) return null
  const tenths = Math.round(ratio * 100) / 10
  return tenths > 0 && tenths < 10 ? tenths : null
}

// ---------- coupon pages ----------

/** /coupon/26707. Coupon codes are ASCII, so no encoding is needed. */
export function couponPath(code: string): string {
  return `/coupon/${encodeURIComponent(code)}`
}

export function findCoupon(coupons: Coupon[], code: string): Coupon | undefined {
  return coupons.find((coupon) => coupon.coupon_num === code)
}
