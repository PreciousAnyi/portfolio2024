import type { Metadata } from 'next'
import { PhotoWall } from '@/components/PhotoWall'
import { Screen } from '@/components/Screen'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Photos', description: 'Pictures from the teams and programs I have been part of.' }
export default async function Photos() {
  const { profile, badges } = await getContent()
  const photos = badges.flatMap((b) => { const seen = new Set<string>(); return [...b.chapters.flatMap((c) => c.photos), ...b.album].filter((p) => !seen.has(p.src) && seen.add(p.src)).map((p) => ({ ...p, badge: b.id })) })
  const groups = badges.filter((b) => photos.some((p) => p.badge === b.id)).map((b) => ({ id: b.id, name: b.org }))
  return <Screen side="leader" links={profile}><main className="photos">{photos.length ? <PhotoWall photos={photos} groups={groups} /> : <><h1>Photos</h1><p className="empty">Photos are on their way.</p></>}</main></Screen>
}
