import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CouponBrowser } from '@/components/CouponBrowser'
import { ListingJsonLd } from '@/components/JsonLd'
import { SiteFooter } from '@/components/SiteFooter'
import { getCoupons } from '@/lib/coupon-data'
import { DEFAULT_QUERY, couponHref } from '@/lib/coupon-query'
import { landingTags, paginate, sortCoupons } from '@/lib/coupons'
import { currentMonthLabel, latestUpdate } from '@/lib/dates'
import { facetCounts } from '@/lib/facets'
import { FILTER_PARAMS } from '@/lib/filter-params'
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site'

/*
 * One page of the unfiltered listing, prerendered. Shared by "/" (page 1) and
 * /listing/[page], which next.config.ts serves at /?page=N.
 */

function listingTitle(count: number) {
  // The month answers "最新 / 2026年11月" searches and signals freshness in results.
  return `${SITE_NAME}｜${currentMonthLabel()}最新 Pizza Hut 優惠代碼 ${count} 組`
}

export async function listingMetadata(page: number): Promise<Metadata> {
  const count = (await getCoupons()).length
  const suffix = page > 1 ? `（第 ${page} 頁）` : ''
  // Filtered views are the same document, so they canonicalise here as well.
  const canonical = couponHref({ ...DEFAULT_QUERY, page })

  return {
    // absolute: the layout's "%s｜必勝客折價券大全" template would repeat the name.
    title: { absolute: `${listingTitle(count)}${suffix}` },
    description: SITE_DESCRIPTION,
    robots: { index: true, follow: true },
    alternates: { canonical },
    openGraph: { url: canonical },
  }
}

/**
 * A shared filter link gets the prerendered, unfiltered cards first. This runs
 * while the page is parsed and hides them until the browser has applied the
 * filter, so the wrong list never flashes. See .coupon-results in globals.css.
 */
const FILTERED_LINK_SCRIPT = `(function(){var p=new URLSearchParams(location.search);if(${JSON.stringify(
  FILTER_PARAMS
)}.some(function(k){return p.has(k)}))document.documentElement.dataset.view='pending'})()`

export async function ListingPage({ page }: { page: number }) {
  const coupons = await getCoupons()
  const slice = paginate(sortCoupons(coupons, DEFAULT_QUERY.sort), page)

  // A page number past the end is a dead URL, not the last page under a
  // different address.
  if (page > slice.pageCount) notFound()

  const updated = latestUpdate(coupons)

  return (
    <main className="container">
      <script dangerouslySetInnerHTML={{ __html: FILTERED_LINK_SCRIPT }} />
      <ListingJsonLd
        coupons={slice.items}
        path={couponHref({ ...DEFAULT_QUERY, page })}
        dateModified={updated}
      />
      <CouponBrowser
        initial={slice}
        facets={facetCounts(coupons)}
        updated={updated}
        title={listingTitle(coupons.length)}
      />
      <SiteFooter tags={landingTags(coupons)} updated={updated} />
    </main>
  )
}
