'use client'

import { useTransition } from 'react'
import { couponHref, withQuery, type CouponQuery, type SortMode } from '@/lib/coupon-query'
import { useListNavigation } from '@/lib/list-view'
import { QueryFields } from './QueryFields'

export function SortSelect({ query }: { query: CouponQuery }) {
  const list = useListNavigation()
  const [, startTransition] = useTransition()

  return (
    <form className="sort-control" action="/" method="get" data-tour="sort">
      <QueryFields query={query} except="sort" />
      <label htmlFor="sort-select">排序</label>
      <select
        id="sort-select"
        name="sort"
        value={query.sort}
        onChange={(event) => {
          const sort = event.target.value as SortMode
          startTransition(async () => {
            await list?.navigate(couponHref(withQuery(query, { sort })))
          })
        }}
      >
        <option value="price-asc">價格低 → 高</option>
        <option value="price-desc">價格高 → 低</option>
        <option value="discount">折扣最多</option>
      </select>
      <button type="submit" className="sr-only">
        套用排序
      </button>
    </form>
  )
}
