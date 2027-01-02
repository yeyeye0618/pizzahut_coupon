import { NotFoundPage } from '@/components/NotFoundPage'

/**
 * An unknown tag, or a page number past the end (a tag's page count shrinks
 * when its coupons expire). Having this boundary in the route makes Vercel
 * answer such URLs with 404 instead of 500, so search engines drop them.
 */
export default function TagNotFound() {
  return (
    <NotFoundPage title="找不到這個分類頁">
      這個分類或頁碼目前沒有優惠，通常是優惠到期後數量變少、頁數跟著減少。
    </NotFoundPage>
  )
}
