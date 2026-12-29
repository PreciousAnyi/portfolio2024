import type { Metadata } from 'next'
import { Chat } from '@/components/Chat'
import { Screen } from '@/components/Screen'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'Messages', description: 'Send me a message. It goes straight to my email.' }
export default async function Messages({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { profile, cv } = await getContent()
  const from = (await searchParams).from === 'leader' ? 'leader' : 'engineer'
  return <Screen side={from} links={profile} className="messages"><main><Chat from={from} name={profile.name} email={cv.email} /></main></Screen>
}
