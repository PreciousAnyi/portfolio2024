'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { AppIcon } from './AppIcon'
import { Battery } from './Battery'
import { Clock } from './Clock'

type Side = 'engineer' | 'leader'
type Icon = { src?: string; name: string; color: string }
export function Lock({ name, roles, line, apps, badges, icon }: { name: string; roles: string; line: string; apps: number; badges: number; icon?: Icon }) {
  const [side, setSide] = useState<Side>('engineer')
  const [mail, setMail] = useState(false)
  const router = useRouter()
  const sheet = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; t: number; last: number; v: number; moved: boolean } | null>(null)
  const go = (s = side) => router.push(`/${s}`, { transitionTypes: ['unlock'] })

  // One more message arrives after a moment, as it would on a real phone
  useEffect(() => { const t = setTimeout(() => setMail(true), 3200); return () => clearTimeout(t) }, [])
  useEffect(() => { router.prefetch('/engineer'); router.prefetch('/leader') }, [router])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setSide('engineer')
      else if (e.key === 'ArrowRight') setSide('leader')
      else if (e.key === 'ArrowUp') go()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  const move = (y: number, smooth = false) => {
    const el = sheet.current
    if (!el) return
    el.style.transition = smooth ? 'transform .55s var(--spring), opacity .3s' : 'none'
    el.style.transform = y ? `translate3d(0,${y}px,0)` : ''
    el.style.opacity = y < 0 ? String(1 + y / 900) : ''
  }
  // A wheel or trackpad push upward opens it too
  const wheel = useRef(0)
  return (
    <main className="lock" data-side={side}
      onWheel={(e) => { wheel.current = e.deltaY > 0 ? wheel.current + e.deltaY : 0; if (wheel.current > 140) { wheel.current = -1e6; go() } }}
      onPointerDown={(e) => { if (e.button === 0) drag.current = { y: e.clientY, t: e.timeStamp, last: e.clientY, v: 0, moved: false } }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        const dy = e.clientY - d.y
        if (!d.moved && Math.abs(dy) < 8) return
        if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId) }
        d.v = 0.6 * d.v + 0.4 * ((e.clientY - d.last) / Math.max(1, e.timeStamp - d.t)); d.last = e.clientY; d.t = e.timeStamp
        move(dy < 0 ? dy : dy * 0.18)
      }}
      onPointerUp={(e) => {
        const d = drag.current; drag.current = null
        if (!d?.moved) return
        if (d.v < -0.45 || e.clientY - d.y < -innerHeight * 0.24) go(); else move(0, true)
      }}
      onPointerCancel={() => { drag.current = null; move(0, true) }}
      onClickCapture={(e) => { if (sheet.current?.style.transform) e.preventDefault() }}
    >
      <div className="lock-sheet" ref={sheet}>
        <div className="lock-bar"><span><svg width="13" height="16" viewBox="0 0 13 16" aria-hidden="true"><path fillRule="evenodd" d="M6.500 0A6.300 6.300 0 0 0 .2 6.300C.2 10.700 6.500 16 6.500 16s6.300-5.300 6.300-9.700A6.300 6.300 0 0 0 6.500 0Zm0 8.700a2.400 2.400 0 1 1 0-4.800 2.400 2.400 0 0 1 0 4.800Z" fill="currentColor" /></svg>Lagos, Nigeria</span><Battery /></div>
        <p className="lock-date"><Clock show="long" /></p>
        <p className="lock-time" aria-hidden="true"><Clock /></p>
        <Image className="lock-me" src="/precious-hd2.webp" alt={`Portrait of ${name}`} width={2340} height={2560} unoptimized preload fetchPriority="high" draggable={false} />
        <h1 className="sr-only">{name}, {roles}</h1>
        <div className="lock-foot">
          <div className="notes" data-mail={mail || undefined}>
            {mail && <Link className="note new" href={`/messages?from=${side}`} transitionTypes={['open']} draggable={false}><AppIcon src="/icons/msg.svg" color="#34c759" /><span><b>Want to work with me?</b>Tap to tell me about your idea.</span></Link>}
            <Link className="note" href={`/${side}`} transitionTypes={['unlock']} draggable={false}><img src="/face.webp" alt="" width={42} height={42} draggable={false} /><span><b>{name}</b>{roles}.<i> {line}</i></span></Link>
            {(side === 'engineer' ? apps : badges) > 0 && <Link className="note count" key={side} href={`/${side}`} transitionTypes={['unlock']} draggable={false}>
              {side === 'engineer' ? <><AppIcon src={icon?.src} name={icon?.name} color={icon?.color || '#ffffff'} /><span><b>{apps} apps installed</b>Unlock to see what I’ve built.</span></>
                : <><AppIcon src="/icons/photos.svg" color="#ffffff" /><span><b>{badges} badges collected</b>Unlock to read their scrapbooks.</span></>}
            </Link>}
          </div>
          <div className="seg" role="group" aria-label="Choose who you want to meet">
            <i aria-hidden="true" />
            <button type="button" aria-pressed={side === 'engineer'} onClick={() => setSide('engineer')}>Engineer</button>
            <button type="button" aria-pressed={side === 'leader'} onClick={() => setSide('leader')}>Leader</button>
          </div>
          <Link className="lock-open" href={`/${side}`} transitionTypes={['unlock']} draggable={false}>
            <span className="on-phone">Swipe up or tap to open</span><span className="on-mac">Meet the {side === 'engineer' ? 'Engineer' : 'Leader'}</span>
          </Link>
          <i className="home-bar" aria-hidden="true" />
        </div>
      </div>
    </main>
  )
}
