import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumb } from '@/components/Breadcrumb'
import { CouponGrid } from '@/components/CouponGrid'
import { Description, ItemList } from '@/components/CouponText'
import { FavoriteButton } from '@/components/FavoriteButton'
import { JsonLd, couponOffer } from '@/components/JsonLd'
import { PriceRow } from '@/components/PriceRow'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteNav } from '@/components/SiteNav'
import { UpdatedAt } from '@/components/UpdatedAt'
import { getCoupons } from '@/lib/coupon-data'
import { DEFAULT_QUERY } from '@/lib/coupon-query'
import { COUPON_CODE, couponItems, formatOrderLink } from '@/lib/coupon-utils'
import { couponPath, findCoupon, landingTags, tagHref } from '@/lib/coupons'
import { latestUpdate } from '@/lib/dates'
import { couponFacets } from '@/lib/facets'
import { relatedCoupons } from '@/lib/related'
import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site'

// Every live coupon is prerendered at deploy and refreshed with the data
// cache. A coupon coupon_fetch adds later renders on its first request; one it
// removes (no longer on Pizza Hut's site) 404s on the next regeneration and
// drops out of the sitemap.
export const revalidate = 86400
export const dynamicParams = true

type Params = { code: string }
type PageProps = { params: Promise<Params> }

export async function generateStaticParams(): Promise<Params[]> {
  const coupons = await getCoupons()
  return coupons.map((coupon) => ({ code: coupon.coupon_num }))
}

async function load(params: Promise<Params>) {
  const { code } = await params
  if (!COUPON_CODE.test(code)) return null
  const coupons = await getCoupons()
  const coupon = findCoupon(coupons, code)
  if (!coupon) return null
  return { coupon, coupons }
}

function pageTitle(code: string, name: string | null, price: number | null) {
  // Some names already carry the price ("番茄肉醬起司麵 $69 (原價$139)"); don't repeat it.
  const showPrice = price != null && !(name ?? '').includes(`$${price}`)
  return `必勝客優惠代碼 ${code}${name ? `｜${name}` : ''}${showPrice ? ` $${price}` : ''}`
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await load(params)
  if (!data) return { title: { absolute: `優惠代碼已下架｜${SITE_NAME}` }, robots: { index: false } }

  const { coupon } = data
  const title = pageTitle(coupon.coupon_num, coupon.name, coupon.price)
  const items = couponItems(coupon)
  const contents = items.length ? items.join('、') : (coupon.description ?? '').slice(0, 80)
  const description = `${coupon.name ? `${coupon.name}：` : ''}${contents}${
    coupon.price != null ? `，優惠價 $${coupon.price}` : ''
  }。必勝客（Pizza Hut）優惠代碼 ${coupon.coupon_num}，一鍵帶入代碼訂餐。`.slice(0, 160)
  const path = couponPath(coupon.coupon_num)

  return {
    title: { absolute: `${title}｜${SITE_NAME}` },
    description,
    alternates: { canonical: path },
    openGraph: { url: path, title, description },
  }
}

export default async function CouponPage({ params }: PageProps) {
  const data = await load(params)
  if (!data) notFound()

  const { coupon, coupons } = data
  const code = coupon.coupon_num
  const tags = couponFacets(coupon)
  const landing = landingTags(coupons)
  const landingSet = new Set(landing.map(({ tag }) => tag))
  const primaryTag = tags.find((tag) => landingSet.has(tag))
  const items = couponItems(coupon)
  const description = (coupon.description ?? '').trim()
  const related = relatedCoupons(coupons, coupon)
  const updated = latestUpdate(coupons)
  const path = couponPath(code)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@id': `${absoluteUrl(path)}#offer`,
        ...couponOffer(coupon),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
          ...(primaryTag
            ? [{ '@type': 'ListItem', position: 2, name: `${primaryTag}優惠券`, item: absoluteUrl(tagHref(primaryTag)) }]
            : []),
          { '@type': 'ListItem', position: primaryTag ? 3 : 2, name: `優惠代碼 ${code}`, item: absoluteUrl(path) },
        ],
      },
    ],
  }

  return (
    <main className="container">
      <JsonLd data={jsonLd} />

      <section className="hero coupon-hero">
        <div className="hero-top">
          <Breadcrumb
            current={code}
            parent={primaryTag ? { name: primaryTag, href: tagHref(primaryTag) } : undefined}
          />
          <SiteNav />
        </div>

        <div className="coupon-hero-head">
          <h1>
            <span className="coupon-h1-label">必勝客優惠代碼</span>
            <span className="code coupon-h1-code">{code}</span>
            {coupon.name && <span className="coupon-h1-name">{coupon.name}</span>}
          </h1>
          <FavoriteButton code={code} />
        </div>

        {tags.length > 0 && (
          <div className="tags-list coupon-page-tags" role="group" aria-label="優惠標籤">
            {tags.map((tag) =>
              landingSet.has(tag) ? (
                <Link key={tag} className="tags-item" href={tagHref(tag)}>
                  {tag}
                </Link>
              ) : (
                <span key={tag} className="tags-item">
                  {tag}
                </span>
              )
            )}
          </div>
        )}

        <PriceRow coupon={coupon} className="coupon-page-price" />

        <h2 className="coupon-section-title">套餐內容</h2>
        {items.length > 0 ? (
          <ItemList items={items} keyword="" />
        ) : (
          <p className="full-desc-text">
            <Description text={description || '暫無說明'} keyword="" />
          </p>
        )}

        <a
          className="copy-btn coupon-order-cta"
          href={formatOrderLink(code)}
          target="_blank"
          rel="noopener noreferrer nofollow"
        >
          帶入代碼 {code} 前往訂餐
        </a>

        {items.length > 0 && description && (
          <details className="full-desc">
            <summary>完整說明與使用條件</summary>
            <p className="full-desc-text">
              <Description text={description} keyword="" />
            </p>
          </details>
        )}

        {updated && (
          <p className="status">
            資料更新：<UpdatedAt date={updated} />
          </p>
        )}
      </section>

      {related.length > 0 && (
        <section aria-labelledby="related-title">
          <h2 id="related-title" className="related-title">
            相似的必勝客優惠
          </h2>
          <CouponGrid query={DEFAULT_QUERY} coupons={related} />
        </section>
      )}

      <SiteFooter tags={landing} updated={updated} />
    </main>
  )
}
