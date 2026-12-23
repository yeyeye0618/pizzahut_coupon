'use client'

import { createContext, use, useSyncExternalStore } from 'react'
import type { Coupon } from './supabase'

/*
 * State behind the home page's in-browser list: which view the URL asks for,
 * and the full coupon data once something needs it.
 */

// ---------- the URL ----------

const urlListeners = new Set<() => void>()

/**
 * Kept while the browser is already on another page's URL (Back to a coupon
 * page): the old list stays put until the router swaps it out.
 */
let lastSearch: string | null = null

function readSearch(): string | null {
  if (location.pathname === '/') lastSearch = location.search
  return lastSearch
}

function subscribeUrl(listener: () => void) {
  urlListeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    urlListeners.delete(listener)
    window.removeEventListener('popstate', listener)
    if (!urlListeners.size) lastSearch = null
  }
}

/** The home page's query string, or null during server rendering and hydration. */
export function useListSearch(): string | null {
  return useSyncExternalStore(subscribeUrl, readSearch, () => null)
}

/** Next's router follows history.pushState, so Back and Forward keep working. */
function pushListUrl(href: string) {
  window.history.pushState(null, '', href)
  urlListeners.forEach((listener) => listener())
}

// ---------- the data ----------

type CouponData = { coupons: Coupon[] | null; failed: boolean }

const NOT_LOADED: CouponData = { coupons: null, failed: false }
const dataListeners = new Set<() => void>()
let data = NOT_LOADED
let request: Promise<void> | null = null

function setData(next: CouponData) {
  data = next
  dataListeners.forEach((listener) => listener())
}

/** Loads every coupon once. Never rejects: a failure shows up as `failed`. */
export function loadCoupons(): Promise<void> {
  if (data.coupons) return Promise.resolve()
  // Trying again: say it is loading rather than leave the old error up.
  if (data.failed) setData(NOT_LOADED)
  request ??= fetch('/coupons.json')
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return response.json()
    })
    .then((coupons: Coupon[]) => setData({ coupons, failed: false }))
    .catch(() => {
      request = null
      setData({ coupons: null, failed: true })
    })
  return request
}

function subscribeData(listener: () => void) {
  dataListeners.add(listener)
  return () => {
    dataListeners.delete(listener)
  }
}

export function useCouponData(): CouponData {
  return useSyncExternalStore(subscribeData, () => data, () => NOT_LOADED)
}

// ---------- navigation ----------

let cancelPending: (() => void) | null = null

/** Drop a view still waiting for the data: the visitor has moved on. */
export function cancelListNavigation() {
  cancelPending?.()
}

/**
 * Show another view of the list, once the data for it is there. Settles at
 * once when cancelled: callers await it inside a transition, and React holds
 * every later transition, such as opening a coupon, until that one is done.
 * Resolves to whether the view changed.
 */
export async function navigateList(href: string): Promise<boolean> {
  cancelListNavigation()
  let cancelled = false
  await Promise.race([
    loadCoupons(),
    new Promise<void>((resolve) => {
      cancelPending = () => {
        cancelled = true
        resolve()
      }
    }),
  ])
  if (cancelled) return false
  cancelPending = null
  pushListUrl(href)
  return true
}

export type ListNavigation = {
  /** Show another view of the list; settles once it is on screen or dropped. */
  navigate: (href: string) => Promise<void>
}

export const ListNavigationContext = createContext<ListNavigation | null>(null)

/** Null outside the home page's list, where links are ordinary navigations. */
export function useListNavigation(): ListNavigation | null {
  return use(ListNavigationContext)
}
