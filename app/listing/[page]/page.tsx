import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ListingPage, listingMetadata } from '@/components/ListingPage'
import { getCoupons } from '@/lib/coupon-data'
import { numberedPages } from '@/lib/coupons'

/*
 * Pages 2..N of the listing. Their public address is /?page=N (a rewrite in
 * next.config.ts); this path only exists so they can be prerendered.
 */
export const revalidate = 86400
export const dynamicParams = true

type PageProps = { params: Promise<{ page: string }> }

function pageNumber(segment: string): number | null {
  return /^([2-9]|[1-9]\d{1,2})$/.test(segment) ? Number(segment) : null
}

export async function generateStaticParams() {
  return numberedPages((await getCoupons()).length).map((page) => ({ page }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = pageNumber((await params).page)
  return page ? listingMetadata(page) : { robots: { index: false } }
}

export default async function NumberedListingPage({ params }: PageProps) {
  const page = pageNumber((await params).page)
  if (!page) notFound()
  return <ListingPage page={page} />
}
