import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { getContent } from '@/lib/store'
// Read on every request: a Studio save does not refresh a stored sitemap
export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { apps, badges } = await getContent()
  return ['', '/engineer', '/leader', '/photos', '/cv', '/messages', ...apps.map((a) => `/engineer/${a.id}`), ...badges.map((b) => `/leader/${b.id}`)].map((p) => ({ url: `${SITE}${p}` }))
}
