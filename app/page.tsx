import { ViewTransition } from 'react'
import { Lock } from '@/components/Lock'
import { SITE } from '@/lib/site'
import { getContent } from '@/lib/store'

export default async function Page() {
  const { profile, apps, badges } = await getContent()
  // Tells search engines who this site belongs to
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: profile.fullName, alternateName: profile.name, jobTitle: profile.role, url: SITE, image: `${SITE}/precious-hd2.webp`, sameAs: [profile.github, profile.linkedin].filter(Boolean) }
  return <ViewTransition exit={{ unlock: 'unlock', default: 'fade' }} enter="fade" default="none"><div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} /><Lock name={profile.name} roles={`${profile.role} and leader`} line={profile.line} apps={apps.length} badges={badges.length} icon={apps[0] && { src: apps[0].icon, name: apps[0].name, color: apps[0].iconColor }} /></div></ViewTransition>
}
