import { formatUpdateDate } from '@/lib/dates'

export function UpdatedAt({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{formatUpdateDate(date)}</time>
}
