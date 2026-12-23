/**
 * URL parameters that turn the listing into a filtered view. Also blocked in
 * robots.ts: their combinations are endless and none of them is indexable.
 * Kept free of imports: next.config.ts reads it too.
 */
export const FILTER_PARAMS = ['tags', 'q', 'sort', 'fav'] as const
