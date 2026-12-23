import { unstable_cache } from 'next/cache'
import { Coupon, getSupabase } from './supabase'

/*
 * Server only. Kept apart from lib/coupons.ts, whose helpers also run in the
 * browser, so the Supabase client never ends up in the client bundle.
 */

/** Cache tag so a coupon_fetch run can invalidate everything with revalidateTag(). */
export const COUPONS_CACHE_TAG = 'coupons'

/**
 * Every coupon, cached across requests. coupon_fetch expires the tag the moment
 * it writes a change, so the daily refresh is only a safety net for a missed
 * call. A short window here is not free: it regenerates every page a crawler
 * touches, and that counts against the Vercel CPU allowance.
 */
export const getCoupons = unstable_cache(
  async (): Promise<Coupon[]> => {
    const { data, error } = await getSupabase().from('coupons').select('*')
    if (error) {
      throw new Error(`Failed to load coupons from Supabase: ${error.message}`)
    }
    return data ?? []
  },
  ['coupons'],
  { revalidate: 86400, tags: [COUPONS_CACHE_TAG] }
)
