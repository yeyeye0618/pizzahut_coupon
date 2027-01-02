import Link from 'next/link'
import type { ReactNode } from 'react'
import { Breadcrumb } from './Breadcrumb'

type NotFoundPageProps = {
  title: string
  /** What probably happened, in the visitor's terms. */
  children: ReactNode
  /** Breadcrumb name for the missing page. */
  crumb?: string
}

/** Every 404 looks the same: what happened, and a way back to live coupons. */
export function NotFoundPage({ title, children, crumb = '找不到頁面' }: NotFoundPageProps) {
  return (
    <main className="container">
      <section className="hero">
        <div className="hero-top">
          <Breadcrumb current={crumb} />
        </div>
        <h1>{title}</h1>
        <p className="subtitle">{children}</p>
        <p className="guide-cta">
          <Link href="/">看目前可用的優惠 →</Link>
        </p>
      </section>
    </main>
  )
}
