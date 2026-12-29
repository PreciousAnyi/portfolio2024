'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Clock } from './Clock'

type Side = 'engineer' | 'leader'
export function Lock({ name, roles }: { name: string; roles: string }) {
  const [side, setSide] = useState<Side>('engineer')
  const router = useRouter()
  const sheet = useRef<HTMLDivElement>(null)
  const drag = useRef<{ y: number; t: number; last: number; v: number; moved: boolean } | null>(null)
  const go = (s = side) => router.push(`/${s}`, { transitionTypes: ['unlock'] })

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
        <p className="lock-date"><Clock show="long" /></p>
        <p className="lock-time" aria-hidden="true"><Clock /></p>
        <Image className="lock-me" src="/precious.webp" alt={`Portrait of ${name}`} width={1200} height={1313} sizes="(max-width:899px) 200vw, 70vh" preload fetchPriority="high" draggable={false} />
        <div className="lock-name"><h1>{name.split(' ').map((w) => <span key={w}>{w} </span>)}</h1><p>{roles}</p></div>
        <div className="lock-foot">
          <div className="seg" role="group" aria-label="Choose who you want to meet">
            <i aria-hidden="true" />
            <button type="button" aria-pressed={side === 'engineer'} onClick={() => setSide('engineer')}>Engineer</button>
            <button type="button" aria-pressed={side === 'leader'} onClick={() => setSide('leader')}>Leader</button>
          </div>
          <Link className="lock-open" href={`/${side}`} transitionTypes={['unlock']} draggable={false}>
            <span className="on-phone">Swipe up or tap to open</span><span className="on-mac">Meet the {side === 'engineer' ? 'Engineer' : 'Leader'}</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
