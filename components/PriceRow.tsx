import { discountOf, priceRatio } from '@/lib/coupons'
import type { Coupon } from '@/lib/supabase'

/** Price, the stated 最高價值 when the coupon beats it, and the 折 badge. */
export function PriceRow({ coupon, className }: { coupon: Coupon; className?: string }) {
  const discount = discountOf(coupon)

  return (
    <div className={className ? `price-row ${className}` : 'price-row'}>
      {coupon.price != null ? (
        <span className="price-now">${coupon.price}</span>
      ) : (
        <span className="price-unknown">價格依官網</span>
      )}
      {priceRatio(coupon) !== null && (
        <span className="price-value">
          最高價值 <s>${coupon.original_price}</s>
        </span>
      )}
      {discount != null && <span className="discount-badge">{discount} 折</span>}
    </div>
  )
}
