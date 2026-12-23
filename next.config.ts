import type { NextConfig } from "next";
import { RETIRED_TAGS } from "./lib/tag-slugs";
import { FILTER_PARAMS } from "./lib/filter-params";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Retired tag URLs (the Chinese ones, and the old 比薩/配餐 pages) go to the
  // page that replaced them; see RETIRED_TAGS in lib/tag-slugs.ts. Numbered
  // pages land on page 1, since the new page has its own page count.
  // Permanent redirects keep what search engines already indexed, and they
  // run before any page code.
  async redirects() {
    return Object.entries(RETIRED_TAGS).flatMap(([old, slug]) => {
      const from = `/tag/${encodeURIComponent(old)}`
      const destination = slug ? `/tag/${slug}` : "/"
      return [
        { source: from, destination, permanent: true },
        { source: `${from}/:page`, destination, permanent: true },
      ]
    })
  },
  // Pages 2..N of the listing are prerendered at /listing/N but keep their
  // public address, /?page=N. With a filter in the URL the page number belongs
  // to the filtered list, which the browser works out on "/" itself.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "query", key: "page", value: "(?<page>[2-9]|[1-9]\\d{1,2})" }],
          missing: FILTER_PARAMS.map((key) => ({ type: "query" as const, key })),
          destination: "/listing/:page",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
