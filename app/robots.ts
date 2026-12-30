import type { MetadataRoute } from 'next'
import { FILTER_PARAMS } from '@/lib/filter-params'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Filtered views: endless combinations of the same coupons, all with "/"
      // as their canonical. /?page=N stays open, it leads to every coupon.
      disallow: FILTER_PARAMS.flatMap((param) => [`/*?${param}=`, `/*&${param}=`]),
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
