import type { Metadata } from 'next'
import Link from 'next/link'
import { BadgeRail } from '@/components/BadgeRail'
import { Screen } from '@/components/Screen'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'The Leader', description: 'The leadership journey of Precious Ifeanyi, one badge at a time. Each badge opens a scrapbook of the story behind it.' }
export default async function Leader() {
  const { profile: p, badges } = await getContent()
  return (
    <Screen side="leader" links={p} className="journey">
      <main>
        <div className="journey-top"><h1>My journey</h1><Link className="pill on-phone" href="/engineer" transitionTypes={['cross']}>Engineer</Link><p>{p.journey}</p></div>
        {badges.length ? <BadgeRail badges={badges.map(({ id, org, role, dates, color, hidden }) => ({ id, org, role, dates, color, hidden }))} /> : <p className="empty">The first stories are being written. Please come back soon.</p>}
      </main>
    </Screen>
  )
}
