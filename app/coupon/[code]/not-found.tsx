import { NotFoundPage } from '@/components/NotFoundPage'

/**
 * A code coupon_fetch no longer finds on Pizza Hut's site is deleted from the
 * table, so its page ends here: an honest 404 with a way back to live coupons,
 * rather than stale contents someone might try to order with.
 */
export default function CouponNotFound() {
  return (
    <NotFoundPage title="這組優惠代碼已下架" crumb="已下架">
      必勝客官網已經查不到這組代碼，通常是活動結束或優惠調整。本站會定期回官網確認，失效的代碼會自動移除。
    </NotFoundPage>
  )
}
