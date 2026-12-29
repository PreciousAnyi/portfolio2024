'use client'
import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef } from 'react'
import type { Badge } from '@/lib/types'
import { BadgeCard, Lanyard } from './BadgeCard'
import { Rail } from './Rail'

const drop = [62, 88, 54, 80, 60, 84], lean = [-1.5, 1.2, -0.8, 1.6, -1.2, 1]

/** The badge opened last, so coming back lands on it rather than at the start. */
let opened = ''
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Badges hang from a steel rail and swing when you swipe, like the real thing. */
export function BadgeRail({ badges }: { badges: Pick<Badge, 'id' | 'org' | 'role' | 'dates' | 'color' | 'hidden'>[] }) {
  const wrap = useRef<HTMLDivElement>(null)
  useLayout(() => {
    const slot = opened && wrap.current?.querySelector<HTMLElement>(`[data-badge="${opened}"]`), row = slot && slot.parentElement
    if (!slot || !row) return
    const left = slot.offsetLeft, right = left + slot.offsetWidth
    // Only move if the badge would otherwise be out of sight
    if (right > row.clientWidth - 60) row.scrollTo({ left: left - (row.clientWidth - slot.offsetWidth) / 2, behavior: 'instant' })
  }, [])
  useEffect(() => {
    const row = wrap.current?.querySelector<HTMLElement>('.rail-row')
    if (!row || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const items = [...row.querySelectorAll<HTMLElement>('.hang')].map((el, i) => ({ el, a: 0, v: i % 2 ? 26 : -26, k: 46 + (i % 3) * 9 }))
    let last = row.scrollLeft, speed = 0, f = 0, t0 = 0
    const tick = (t: number) => {
      const dt = Math.min(0.032, (t - (t0 || t - 16)) / 1000); t0 = t
      const s = (row.scrollLeft - last) / Math.max(dt, 0.008); last = row.scrollLeft
      const push = (s - speed) * 0.05; speed = s
      let awake = Math.abs(s) > 2
      for (const m of items) {
        m.v += (-m.k * m.a - 3.1 * m.v) * dt + push
        m.a = Math.max(-16, Math.min(16, m.a + m.v * dt))
        m.el.style.rotate = `${m.a.toFixed(2)}deg`
        if (Math.abs(m.v) > 0.15 || Math.abs(m.a) > 0.05) awake = true
      }
      f = awake ? requestAnimationFrame(tick) : ((t0 = 0), 0)
    }
    const wake = () => { if (!f) f = requestAnimationFrame(tick) }
    const over = (e: PointerEvent) => { const m = items.find((x) => x.el === (e.target as HTMLElement).closest('.hang')); if (m && e.pointerType === 'mouse' && Math.abs(m.v) < 6) { m.v += e.movementX >= 0 ? -22 : 22; wake() } }
    row.addEventListener('scroll', wake, { passive: true }); row.addEventListener('pointerover', over); wake()
    return () => { row.removeEventListener('scroll', wake); row.removeEventListener('pointerover', over); cancelAnimationFrame(f) }
  }, [])
  return (
    <div className="badges" ref={wrap}>
      <i className="pole" aria-hidden="true" />
      <Rail label="My roles">
        {badges.map((b, i) => (
          <div className="slot" key={b.id} data-badge={b.id}>
            <Link className="hang" href={`/leader/${b.id}`} transitionTypes={['open']} aria-label={`${b.role}, ${b.org}. Open the scrapbook`} draggable={false} onClick={() => { opened = b.id }} style={{ transform: `rotate(${lean[i % 6]}deg)` }}>
              <Lanyard id={b.id} color={b.color} length={drop[i % 6]} />
              <span style={{ display: 'block', marginTop: drop[i % 6] + 62 }}><BadgeCard b={b} /></span>
            </Link>
          </div>
        ))}
      </Rail>
    </div>
  )
}
