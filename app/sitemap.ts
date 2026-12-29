import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/store'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { apps, badges } = await getContent()
  return ['', '/engineer', '/leader', '/photos', '/cv', '/messages', ...apps.map((a) => `/engineer/${a.id}`), ...badges.map((b) => `/leader/${b.id}`)].map((p) => ({ url: `https://preciousifeanyi.com${p}` }))
}
