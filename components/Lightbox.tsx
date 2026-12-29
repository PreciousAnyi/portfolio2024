'use client'
import Image from 'next/image'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icons'

export type Shot = { src: string; caption?: string }
const Ctx = createContext<(shots: Shot[], at: number) => void>(() => {})
export const useLightbox = () => useContext(Ctx)

/** Full-screen pictures: swipe or use the arrows, pull down to close. */
export function Lightbox({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ shots: Shot[]; at: number } | null>(null)
  const box = useRef<HTMLDialogElement>(null), row = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const show = useCallback((shots: Shot[], at: number) => { setI(at); setOpen({ shots, at }) }, [])
  useEffect(() => {
    if (!open) return
    box.current?.showModal()
    const el = row.current!
    el.scrollTo({ left: open.at * el.clientWidth, behavior: 'instant' })
  }, [open])
  const close = () => { const b = box.current; if (!b) return; b.dataset.leaving = ''; setTimeout(() => { delete b.dataset.leaving; b.close(); setOpen(null) }, 190) }
  const go = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth, behavior: 'smooth' })
  const pull = useRef<{ x: number; y: number; on: boolean } | null>(null)
  const drag = (y: number) => { const el = row.current; if (el) { el.style.transform = y ? `translateY(${y}px) scale(${1 - y / 2400})` : ''; el.style.transition = y ? 'none' : ''; box.current!.style.setProperty('--dim', String(Math.max(0.2, 1 - y / 500))) } }
  return (
    <Ctx.Provider value={show}>
      {children}
      {open && (
        <dialog ref={box} className="lightbox" aria-label="Picture" onCancel={(e) => { e.preventDefault(); close() }}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); e.stopPropagation() }}>
          <div className="lb-row" ref={row} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            onClick={(e) => { if (!(e.target as HTMLElement).closest('img')) close() }}
            onTouchStart={(e) => { pull.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, on: false } : null }}
            onTouchMove={(e) => { const p = pull.current; if (!p || e.touches.length > 1) return; const dy = e.touches[0].clientY - p.y, dx = Math.abs(e.touches[0].clientX - p.x); if (!p.on && dy > 12 && dy > dx * 1.6) p.on = true; if (p.on) drag(Math.max(0, dy)) }}
            onTouchEnd={(e) => { const p = pull.current; pull.current = null; if (!p?.on) return; if (e.changedTouches[0].clientY - p.y > 110) close(); else drag(0) }}>
            {open.shots.map((s, n) => <figure key={n}><Image src={s.src} alt={s.caption || `Picture ${n + 1}`} width={1600} height={1600} sizes="100vw" loading={Math.abs(n - open.at) < 2 ? 'eager' : 'lazy'} draggable={false} />{s.caption && <figcaption>{s.caption}</figcaption>}</figure>)}
          </div>
          <button type="button" className="round lb-x" aria-label="Close" onClick={close}><Icon name="close" size={20} /></button>
          {open.shots.length > 1 && <>
            <button type="button" className="round lb-prev" aria-label="Previous picture" disabled={i === 0} onClick={() => go(-1)}><Icon name="back" /></button>
            <button type="button" className="round lb-next" aria-label="Next picture" disabled={i === open.shots.length - 1} onClick={() => go(1)}><Icon name="next" /></button>
            <p className="lb-n">{i + 1} of {open.shots.length}</p>
          </>}
        </dialog>
      )}
    </Ctx.Provider>
  )
}
