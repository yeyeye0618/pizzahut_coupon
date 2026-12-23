import { getCoupons } from '@/lib/coupon-data'

/**
 * Every coupon as one static file. The home page filters, searches and sorts
 * in the browser from this, so no filter combination costs a server render.
 */
export const dynamic = 'force-static'
export const revalidate = 86400

export async function GET() {
  return Response.json(await getCoupons())
}
