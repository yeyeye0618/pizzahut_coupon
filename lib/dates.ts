import type { Coupon } from './supabase'

/** Newest updated_at in the data: when coupon_fetch last wrote anything. */
export function latestUpdate(coupons: Coupon[]): Date | null {
  let latest: Date | null = null
  for (const coupon of coupons) {
    const updated = new Date(coupon.updated_at)
    if (Number.isNaN(updated.getTime())) continue
    if (!latest || updated > latest) latest = updated
  }
  return latest
}

/** 2026/10/29, in Taiwan time whatever timezone the server runs in. */
export function formatUpdateDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

/** "2026年11月" in Taiwan time, for "this month's coupons" titles. */
export function currentMonthLabel(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(now)
  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  return `${year}年${month}月`
}
