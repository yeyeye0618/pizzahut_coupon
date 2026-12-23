import { ListingPage, listingMetadata } from '@/components/ListingPage'

// Static. Filters, search, sort and favourites run in the browser
// (components/CouponBrowser.tsx); reading searchParams here would turn every
// visit back into a server render.
export const revalidate = 86400

export function generateMetadata() {
  return listingMetadata(1)
}

export default function HomePage() {
  return <ListingPage page={1} />
}
