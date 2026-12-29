import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'
import { AddToPhone } from '@/components/AddToPhone'
import { AppIcon } from '@/components/AppIcon'
import { Icon } from '@/components/Icons'
import { Slides } from '@/components/Slides'
import { inkOn, pageColor } from '@/lib/color'
import { getContent } from '@/lib/store'

type Props = { params: Promise<{ app: string }> }
export async function generateStaticParams() { return (await getContent()).apps.map((a) => ({ app: a.id })) }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { app } = await params
  const a = (await getContent()).apps.find((x) => x.id === app)
  return a ? { title: a.name, description: a.line } : {}
}

export default async function AppPage({ params }: Props) {
  const { app } = await params
  const { apps } = await getContent()
  const i = apps.findIndex((x) => x.id === app), a = apps[i]
  if (!a) notFound()
  const page = pageColor(a.page, a.iconColor), ink = inkOn(page)
  const next = apps[(i + 1) % apps.length]
  const live = a.links[0]?.url
  return (
    <ViewTransition enter="zoom" exit={{ open: 'zoom', back: 'zoom', default: 'fade' }} default="none">
      <main className="detail" style={{ '--page': page, '--on': ink, '--chip': ink, '--chip-ink': page } as React.CSSProperties}>
        <nav className="detail-nav"><Link className="pill soft" href="/engineer" transitionTypes={['back']}><Icon name="home" size={20} />Home</Link>
          <Link className="pill soft" href={`/engineer/${next.id}`} transitionTypes={['open']}>{next.name}<Icon name="next" size={17} /></Link></nav>
        <div className="detail-top">
          <div>
            <div className="detail-id"><ViewTransition name={`icon-${a.id}`} share={{ open: 'morph', default: 'none' }} default="none"><AppIcon src={a.icon} name={a.name} color={a.iconColor} /></ViewTransition><span className="kind">{a.type}</span></div>
            <h1>{a.name}</h1><p className="lead">{a.line}</p>{a.about && <p className="more">{a.about}</p>}
            {a.links.length > 0 && <div className="links">{a.links.map((l) => <a key={l.url} className="pill" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}{a.type === 'PWA' && live && <AddToPhone name={a.name} url={live} />}</div>}
          </div>
          {a.facts.length > 0 && <dl>{a.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}
        </div>
        {a.slides.length > 0 ? <Slides slides={a.slides} name={a.name} /> : <p className="no-shots">Pictures are coming soon.</p>}
      </main>
    </ViewTransition>
  )
}
