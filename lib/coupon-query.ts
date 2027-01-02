import { COUPON_CODE } from './coupon-utils'
import { normalizeFacets } from './facets'

/*
 * What the list is asked to show, and how that is written in the URL.
 */

export type SortMode = 'price-asc' | 'price-desc' | 'discount'

const SORT_MODES: readonly SortMode[] = ['price-asc', 'price-desc', 'discount']

export type CouponQuery = {
  q: string
  /** Selected filters (lib/facets.ts): sizes match any, contents match all. */
  tags: string[]
  sort: SortMode
  page: number
  /**
   * Favourites view: the coupon codes to restrict to, or null when the view
   * is not active. The list travels in the URL (the favourites themselves live
   * in localStorage), so it can be shared like any other filter.
   */
  fav: string[] | null
}

export const DEFAULT_QUERY: CouponQuery = {
  q: '',
  tags: [],
  sort: 'price-asc',
  page: 1,
  fav: null,
}

/** Upper bound on codes read from ?fav=, so a crafted URL cannot get huge. */
const MAX_FAV_CODES = 500

/** Reads a query string such as location.search. */
export function parseCouponSearch(search: string): CouponQuery {
  const params = new URLSearchParams(search)
  // A parameter given once may be a list: only then is ?tags=a,b split.
  const tags = params.getAll('tags')
  const page = Number.parseInt(params.get('page') ?? '1', 10)

  return {
    q: (params.get('q') ?? '').trim(),
    // Links from before the grouped filters may carry ?mode= and old tag
    // names; mode is ignored and the names are mapped or dropped.
    tags: normalizeFacets((tags.length > 1 ? tags : splitList(tags[0])).map((tag) => tag.trim())),
    sort: SORT_MODES.find((mode) => mode === params.get('sort')) ?? DEFAULT_QUERY.sort,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    fav: parseFav(params.get('fav')),
  }
}

function splitList(value = ''): string[] {
  return value.split(',')
}

function parseFav(value: string | null): string[] | null {
  if (value === null) return null
  const codes = splitList(value)
    .map((code) => code.trim())
    .filter((code) => COUPON_CODE.test(code))
  return [...new Set(codes)].slice(0, MAX_FAV_CODES)
}

/** The query as URL parameters, omitting anything that is still the default. */
export function couponParams(query: CouponQuery): URLSearchParams {
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.tags.length) params.set('tags', query.tags.join(','))
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort)
  if (query.page > 1) params.set('page', String(query.page))
  if (query.fav) params.set('fav', query.fav.join(','))
  return params
}

/** The home page's address for a query. */
export function couponHref(query: CouponQuery): string {
  const search = couponParams(query).toString()
  return search ? `/?${search}` : '/'
}

/** A query change always returns to page 1 unless the change *is* the page. */
export function withQuery(query: CouponQuery, patch: Partial<CouponQuery>): CouponQuery {
  const next = { ...query, ...patch }
  if (patch.page === undefined) {
    next.page = 1
  }
  return next
}

export function toggleTag(query: CouponQuery, tag: string): CouponQuery {
  const tags = query.tags.includes(tag)
    ? query.tags.filter((t) => t !== tag)
    : [...query.tags, tag]
  return withQuery(query, { tags })
}

/**
 * True when the view is a user-driven slice rather than a canonical listing.
 * Only canonical listings are prerendered; slices are worked out in the browser.
 */
export function isFilteredView(query: CouponQuery): boolean {
  return (
    Boolean(query.q) ||
    query.tags.length > 0 ||
    query.sort !== DEFAULT_QUERY.sort ||
    query.fav !== null
  )
}
