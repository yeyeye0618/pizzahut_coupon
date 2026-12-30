import type { CouponQuery } from '@/lib/coupon-query'
import type { FacetCount, FacetGroup } from '@/lib/facets'
import { SearchBox } from './SearchBox'
import { TagFilters } from './TagFilters'
import { SiteNav } from './SiteNav'
import { UpdatedAt } from './UpdatedAt'

type CouponFiltersProps = {
  query: CouponQuery
  facets: Record<FacetGroup, FacetCount[]>
  total: number
  /** Waiting for the coupon data this view needs. */
  loading: boolean
  /** Null when there is no list to count: still loading, or loading failed. */
  showing: number | null
  matched: number | null
  /** Newest updated_at in the data, shown so visitors can judge freshness. */
  updated: Date | null
}

function matchedStatus(query: CouponQuery, matched: number, total: number): string {
  const hasFilter = Boolean(query.q) || query.tags.length > 0
  if (query.fav !== null) return `最愛：${matched} 筆${hasFilter ? '符合條件' : ''}`
  if (hasFilter) return `找到 ${matched} 筆符合條件的結果`
  return `已收錄 ${total} 筆最新優惠`
}

/**
 * Filter state lives in the URL rather than in React state, so any view can be
 * shared or reopened.
 */
export function CouponFilters({ query, facets, total, loading, showing, matched, updated }: CouponFiltersProps) {
  const status = loading
    ? '優惠券載入中…'
    : matched === null
      ? '優惠券載入失敗'
      : matchedStatus(query, matched, total)

  return (
    <section className="hero">
      <div className="hero-top">
        <div className="brand">
          <span className="brand-dot" />
          PIZZA HUT COUPON
        </div>
        <SiteNav tour />
      </div>
      <h1>必勝客折價券大全</h1>
      <p className="subtitle">
        收錄台灣 Pizza Hut 最新優惠代碼，可依比薩尺寸和套餐內容篩選，一鍵跳轉即可訂餐。
      </p>

      <div className="controls">
        <SearchBox query={query} />
        <div className="pill">
          總數 <span>{total}</span>
        </div>
        <div className="pill">
          顯示中 <span>{showing ?? '–'}</span>
        </div>
      </div>

      <div className="filter-bar">
        <TagFilters query={query} facets={facets} />
      </div>

      <p className="status" aria-live="polite">
        {status}
        {updated && (
          <>
            <span aria-hidden="true"> · </span>
            資料更新 <UpdatedAt date={updated} />
          </>
        )}
      </p>
    </section>
  )
}
