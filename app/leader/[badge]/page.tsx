import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'
import { Book } from '@/components/Book'
import { getContent } from '@/lib/store'

type Props = { params: Promise<{ badge: string }> }
const find = async ({ params }: Props) => { const { badge } = await params; return (await getContent()).badges.find((b) => b.id === badge) }
export async function generateStaticParams() { return (await getContent()).badges.map((b) => ({ badge: b.id })) }
export async function generateMetadata(p: Props): Promise<Metadata> { const b = await find(p); return b ? { title: `${b.org} scrapbook`, description: `${b.role}, ${b.org}. ${b.dates}` } : {} }

export default async function BadgePage(p: Props) {
  const b = await find(p)
  if (!b) notFound()
  return <ViewTransition enter="fade" exit="fade" default="none"><main className="screen leader book-screen"><h1 className="sr">{b.org} scrapbook</h1><Book badge={b} /></main></ViewTransition>
}
