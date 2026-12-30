import { couponParams, type CouponQuery } from '@/lib/coupon-query'

/**
 * The rest of the current view as hidden fields, so a form submitted before
 * the page is interactive changes its own parameter and keeps the others.
 */
export function QueryFields({ query, except }: { query: CouponQuery; except: 'q' | 'sort' }) {
  const params = couponParams({ ...query, page: 1 })
  params.delete(except)
  return Array.from(params, ([name, value]) => (
    <input key={name} type="hidden" name={name} value={value} />
  ))
}
