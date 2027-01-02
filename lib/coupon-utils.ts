import type { Coupon } from './supabase'

/** What a coupon code may look like; anything else in a URL is ignored. */
export const COUPON_CODE = /^[A-Za-z0-9_-]{1,32}$/

/** The coupon's parsed item lines; empty until coupon_fetch has parsed it. */
export function couponItems(coupon: Coupon): string[] {
  return coupon.items?.filter(Boolean) ?? []
}

export function normalizeTags(rawTags: string | string[] | null | undefined): string[] {
  const source = Array.isArray(rawTags) ? rawTags : String(rawTags ?? '').split(/[、,，|]/)
  return source.map((tag) => String(tag ?? '').trim()).filter(Boolean)
}

export function formatOrderLink(code: string) {
  return `https://www.pizzahut.com.tw/order/?mode=step_2&type_id=1025&cno=${code}`
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
