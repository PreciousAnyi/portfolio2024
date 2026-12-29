import { ViewTransition } from 'react'
import { Lock } from '@/components/Lock'
import { getContent } from '@/lib/store'

export default async function Page() {
  const { profile } = await getContent()
  return <ViewTransition exit={{ unlock: 'unlock', default: 'fade' }} enter="fade" default="none"><div><Lock name={profile.name} roles={`${profile.role} and leader`} /></div></ViewTransition>
}
