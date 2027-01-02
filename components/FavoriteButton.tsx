'use client'

import { toggleFavorite, useFavorites } from '@/lib/favorites'
import { StarIcon } from './StarIcon'

/**
 * Star toggle on a coupon card.
 *
 * Unstarring inside the favourites view leaves the card in place (hollow star)
 * so a slip of the finger can be undone; it drops out the next time the view
 * is opened.
 */
export function FavoriteButton({ code }: { code: string }) {
  const favorites = useFavorites()
  const active = favorites?.includes(code) ?? false

  return (
    <button
      type="button"
      className="fav-btn"
      data-tour="fav"
      aria-pressed={active}
      aria-label={active ? `將 ${code} 移出最愛` : `將 ${code} 加入最愛`}
      title={active ? '移出最愛' : '加入最愛'}
      onClick={() => toggleFavorite(code)}
    >
      <StarIcon />
    </button>
  )
}
