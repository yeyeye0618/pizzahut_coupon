import Link from 'next/link'
import { SITE_NAME } from '@/lib/site'

type BreadcrumbProps = {
  /** The page being shown. */
  current: string
  /** A level between the home page and this one. */
  parent?: { name: string; href: string }
}

export function Breadcrumb({ current, parent }: BreadcrumbProps) {
  return (
    <nav className="breadcrumb" aria-label="麵包屑">
      <Link href="/">{SITE_NAME}</Link>
      {parent && (
        <>
          <span aria-hidden="true">/</span>
          <Link href={parent.href}>{parent.name}</Link>
        </>
      )}
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  )
}
