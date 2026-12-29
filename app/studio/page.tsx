import type { Metadata } from 'next'
import { Login } from '@/components/studio/Login'
import { Studio } from '@/components/studio/Studio'
import { signedIn, studioReady } from '@/lib/auth'
import { readAll } from '@/lib/store'
import '../leader/leader.css'
import './studio.css'

export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'
export default async function Page() {
  if (!(await signedIn())) return <Login ready={studioReady()} />
  return <Studio start={await readAll()} />
}
