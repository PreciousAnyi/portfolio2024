import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ViewTransition } from 'react'
import { AppIcon } from '@/components/AppIcon'
import { Rail } from '@/components/Rail'
import { Screen } from '@/components/Screen'
import { Tools } from '@/components/Tools'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'The Engineer', description: 'Web and mobile apps built by Precious Ifeanyi with React, Next.js and React Native. See what each one does and how it was made.' }

export default async function Engineer() {
  const { profile: p, apps } = await getContent()
  const pages = Array.from({ length: Math.ceil(apps.length / 10) }, (_, i) => apps.slice(i * 10, i * 10 + 10))
  const stat = apps.find((a) => a.id === p.stat.app)
  return (
    <Screen side="engineer" links={p}>
      <main className="home">
        <section className="hello">
          <div><h1>Hi, I’m<br />{p.name.split(' ')[0]}.</h1><p><b>{p.role}</b>{p.line}</p></div>
          <Image src="/precious.webp" alt={`Portrait of ${p.name}`} width={1200} height={1313} sizes="(max-width:760px) 60vw, 420px" preload />
        </section>
        <section className="apps">
          <h2>Apps I’ve built</h2><p>Tap any app to see what it does and how I made it.</p>
          <Rail label="Apps" step="page" className="app-pages">
            {pages.map((list, i) => (
              <ul className="app-grid" key={i}>
                {list.map((a) => (
                  <li key={a.id}><Link href={`/engineer/${a.id}`} transitionTypes={['open']}>
                    <ViewTransition name={`icon-${a.id}`} share={{ open: 'morph', default: 'none' }} default="none"><AppIcon src={a.icon} name={a.name} color={a.iconColor} /></ViewTransition>
                    <span>{a.name}</span>
                  </Link></li>
                ))}
              </ul>
            ))}
          </Rail>
        </section>
        <section className="tiles">
          {stat && <Link className="card stat" href={`/engineer/${stat.id}`} transitionTypes={['open']}><b>{p.stat.value}</b><span>{p.stat.label}</span><AppIcon src={stat.icon} name={stat.name} color={stat.iconColor} /></Link>}
          <Link className="card meet" href="/leader" transitionTypes={['cross']}><img src="/face.webp" alt="" width={104} height={104} /><span><b>Meet the Leader</b>See my journey</span></Link>
        </section>
        <Tools />
      </main>
    </Screen>
  )
}
