'use client'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icons'

/** A row you swipe on a phone and click through on a laptop. The browser does the scrolling, so it stays smooth. */
export function Rail({ children, label, className = '', step = 'item' }: { children: ReactNode; label: string; className?: string; step?: 'item' | 'page' }) {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState({ i: 0, n: 1, start: true, end: false })
  const read = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const kids = [...el.children] as HTMLElement[]
    const n = max < 4 ? 1 : step === 'page' ? kids.length : kids.length
    let i = 0, best = 1e9
    const mid = el.scrollLeft + (max > 4 ? (el.scrollLeft / max) * el.clientWidth : 0)
    kids.forEach((k, j) => { const d = Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid); if (d < best) { best = d; i = j } })
    if (el.scrollLeft < 4) i = 0
    if (el.scrollLeft > max - 4) i = kids.length - 1
    setAt((o) => { const x = { i, n, start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 }; return o.i === x.i && o.n === x.n && o.start === x.start && o.end === x.end ? o : x })
  }, [step])
  useEffect(() => {
    const el = ref.current!
    let f = 0
    const on = () => { cancelAnimationFrame(f); f = requestAnimationFrame(read) }
    el.addEventListener('scroll', on, { passive: true })
    const ro = new ResizeObserver(on); ro.observe(el); on()
    return () => { el.removeEventListener('scroll', on); ro.disconnect(); cancelAnimationFrame(f) }
  }, [read])
  const go = (d: number) => {
    const el = ref.current!, kids = [...el.children] as HTMLElement[]
    const w = kids.length > 1 ? kids[1].offsetLeft - kids[0].offsetLeft : el.clientWidth
    el.scrollBy({ left: d * (step === 'page' ? el.clientWidth : Math.max(w, Math.floor((el.clientWidth * 0.7) / w) * w)), behavior: 'smooth' })
  }
  return (
    <div className={`rail ${className}`} data-more={at.n > 1 || undefined}>
      <div className="rail-row" ref={ref} tabIndex={0} role="group" aria-label={label}>{children}</div>
      <button type="button" className="round rail-prev" aria-label="Back" disabled={at.start} onClick={() => go(-1)}><Icon name="back" /></button>
      <button type="button" className="round rail-next" aria-label="More" disabled={at.end} onClick={() => go(1)}><Icon name="next" /></button>
      {at.n > 1 && <div className="dots" aria-hidden="true">{Array.from({ length: at.n }, (_, i) => <i key={i} data-on={i === at.i || undefined} />)}</div>}
    </div>
  )
}
