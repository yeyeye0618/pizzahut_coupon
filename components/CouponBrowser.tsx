'use client'

import { notFound } from 'next/navigation'
import { useEffect, useMemo, useRef } from 'react'
import {
  DEFAULT_QUERY,
  couponHref,
  isFilteredView,
  parseCouponSearch,
  withQuery,
} from '@/lib/coupon-query'
import { filterCoupons, paginate, sortCoupons, type CouponPage } from '@/lib/coupons'
import type { FacetCount, FacetGroup } from '@/lib/facets'
import {
  ListNavigationContext,
  cancelListNavigation,
  loadCoupons,
  navigateList,
  useCouponData,
  useListSearch,
} from '@/lib/list-view'
import { CouponFilters } from './CouponFilters'
import { CouponGrid } from './CouponGrid'
import { Pagination } from './Pagination'
import { Tour } from './Tour'

type CouponBrowserProps = {
  /** The page of the unfiltered listing that was prerendered. */
  initial: CouponPage
  facets: Record<FacetGroup, FacetCount[]>
  updated: Date | null
  /** Document title without the page-number suffix. */
  title: string
}

const warm = () => void loadCoupons()

/**
 * The list and its controls. The prerendered page is shown as is, so crawlers
 * and users without JS get real cards; any other view (a filter, a search, a
 * sort, another page) is worked out here from /coupons.json. The URL stays the
 * source of truth, so views can be shared and Back works.
 */
export function CouponBrowser({ initial, facets, updated, title }: CouponBrowserProps) {
  const search = useListSearch()
  const { coupons, failed } = useCouponData()

  const query = useMemo(
    () => (search === null ? { ...DEFAULT_QUERY, page: initial.page } : parseCouponSearch(search)),
    [search, initial.page]
  )
  const filtered = isFilteredView(query)
  const prerendered = !filtered && query.page === initial.page

  const view = useMemo(() => {
    if (prerendered) return initial
    if (!coupons) return null
    return paginate(sortCoupons(filterCoupons(coupons, query), query.sort), query.page)
  }, [prerendered, initial, coupons, query])

  useEffect(() => {
    if (!prerendered) warm()
  }, [prerendered])

  // The filter from a shared link is applied (or loading and saying so), so
  // the results no longer need hiding. See FILTERED_LINK_SCRIPT.
  useEffect(() => {
    if (search !== null) delete document.documentElement.dataset.view
  }, [search])

  // Set again once the view is ready: on a shared link the router writes the
  // prerendered title after the first pass.
  const { page } = query
  useEffect(() => {
    document.title = page > 1 ? `${title}（第 ${page} 頁）` : title
  }, [title, page, view])

  const loading = !view && !failed

  // Going anywhere else while a view waits for its data must win over it.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (link && link.getAttribute('target') !== '_blank') cancelListNavigation()
    }
    document.addEventListener('click', onClick, { capture: true })
    window.addEventListener('popstate', cancelListNavigation)
    return () => {
      document.removeEventListener('click', onClick, { capture: true })
      window.removeEventListener('popstate', cancelListNavigation)
      cancelListNavigation()
    }
  }, [])

  const results = useRef<HTMLElement>(null)
  const retry = () => {
    // The button is about to go away; keep keyboard focus where the list will be.
    results.current?.focus({ preventScroll: true })
    warm()
  }

  const navigation = useMemo(
    () => ({
      navigate: async (href: string) => {
        if (!(await navigateList(href))) return
        // Like a page navigation: start at the top unless it is still in view.
        const main = document.querySelector('main')
        if (main && main.getBoundingClientRect().top < 0) {
          window.scrollTo({ top: 0, behavior: 'instant' })
        }
      },
    }),
    []
  )

  // A page number past the end is a dead URL, not the last page under a
  // different address.
  if (view && view.total > 0 && query.page > view.pageCount) notFound()

  return (
    <ListNavigationContext value={navigation}>
      <div onPointerEnter={warm} onFocus={warm}>
        <CouponFilters
          query={query}
          facets={facets}
          total={initial.total}
          loading={loading}
          showing={view?.items.length ?? null}
          matched={view?.total ?? null}
          updated={updated}
        />
      </div>

      <section ref={results} tabIndex={-1} className="coupon-results" aria-busy={loading}>
        {view ? (
          <>
            <CouponGrid query={query} coupons={view.items} />
            <Pagination
              page={view.page}
              pageCount={view.pageCount}
              hrefFor={(n) => couponHref(withQuery(query, { page: n }))}
            />
            {view.total > 0 && (
              <p className="result-summary">
                共 {view.total} 筆，第 {view.page} / {view.pageCount} 頁
              </p>
            )}
          </>
        ) : failed ? (
          <div className="empty">
            <p>優惠券載入失敗，請檢查網路連線後再試一次。</p>
            <button type="button" className="page-link" onClick={retry}>
              重新載入
            </button>
          </div>
        ) : (
          <div className="empty">優惠券載入中…</div>
        )}
      </section>

      {/* First visit only, and only on the plain listing, not a shared filter link. */}
      <Tour autoStart={search !== null && !filtered} />
    </ListNavigationContext>
  )
}
