'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { loadCoupons, useListNavigation } from '@/lib/list-view'
import { useState, useTransition, type MouseEvent, type ReactNode } from 'react'

type NavLinkProps = {
  href: string
  children: ReactNode
  className?: string
  /** Runs inside the navigation transition, for optimistic UI. */
  onNavigate?: () => void
  rel?: string
  'aria-pressed'?: boolean
  'aria-current'?: 'page'
}

/**
 * A link that navigates in a transition and reports that it is doing so.
 *
 * Inside the home page's list it switches the view in the browser. Elsewhere
 * (tag page numbers) it is a normal navigation, fully prefetched the moment
 * the pointer arrives rather than on sight, which would fetch every link on
 * screen. While either is in flight the link says so, so the UI never looks
 * stuck.
 *
 * It renders an ordinary <a href>, so crawlers and middle-click are unaffected.
 */
export function NavLink({ href, children, className, onNavigate, ...rest }: NavLinkProps) {
  const router = useRouter()
  const list = useListNavigation()
  const [isPending, startTransition] = useTransition()
  const [eager, setEager] = useState(false)

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Leave modified clicks to the browser: new tab, new window, download.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    startTransition(async () => {
      onNavigate?.()
      if (list) await list.navigate(href)
      else router.push(href)
    })
  }

  const warm = () => (list ? void loadCoupons() : setEager(true))

  return (
    <>
      <Link
        href={href}
        prefetch={list ? false : eager}
        className={className}
        onClick={handleClick}
        onMouseEnter={warm}
        onFocus={warm}
        onTouchStart={warm}
        data-pending={isPending ? 'true' : undefined}
        {...rest}
      >
        {children}
      </Link>
      {isPending && <span className="nav-progress" aria-hidden="true" />}
    </>
  )
}
