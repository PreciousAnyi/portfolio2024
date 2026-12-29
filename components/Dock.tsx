'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { AppIcon } from './AppIcon'
import type { Side } from './Screen'

export function Dock({ side, links }: { side: Side; links: { github: string; linkedin: string } }) {
  const ref = useRef<HTMLElement>(null)
  const items = [
    side === 'leader' && { k: 'photos', n: 'Photos', h: '/photos', c: '#ffffff' },
    { k: 'msg', n: 'Messages', h: `/messages?from=${side}`, c: '#34c759' },
    side === 'engineer' && { k: 'git', n: 'GitHub', h: links.github, c: '#15181c' },
    { k: 'li', n: 'LinkedIn', h: links.linkedin, c: '#0a66c2' },
    { k: 'cv', n: 'CV', h: '/cv', c: '#ee4b3c' },
  ].filter((x) => !!x)
  // Icons swell under the pointer, the way the Mac dock does
  const swell = (x: number | null) => ref.current?.querySelectorAll<HTMLElement>('a').forEach((a) => {
    const near = x === null ? 0 : Math.max(0, 1 - Math.abs(x - (a.offsetLeft + a.offsetWidth / 2)) / 120)
    a.style.setProperty('--near', near.toFixed(3))
  })
  return (
    <nav className="dock" ref={ref} aria-label="Dock"
      onPointerMove={(e) => { if (e.pointerType === 'mouse') swell(e.clientX - e.currentTarget.getBoundingClientRect().left) }} onPointerLeave={() => swell(null)}>
      {items.map((i) => {
        const inside = <><AppIcon src={`/icons/${i.k}.svg`} color={i.c} /><span className="tip">{i.n}</span></>
        return i.h.startsWith('/')
          ? <Link key={i.k} href={i.h} aria-label={i.n} transitionTypes={['open']}>{inside}</Link>
          : <a key={i.k} href={i.h} aria-label={`${i.n}, opens in a new tab`} target="_blank" rel="noreferrer">{inside}</a>
      })}
    </nav>
  )
}
