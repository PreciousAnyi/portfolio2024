'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { Lightbox, useLightbox } from './Lightbox'

type P = { src: string; caption: string; badge: string }
function Wall({ photos, groups }: { photos: P[]; groups: { id: string; name: string }[] }) {
  const [pick, setPick] = useState(''), [open, setOpen] = useState(false)
  const show = useLightbox(), menu = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => { if (!menu.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', out); addEventListener('keydown', key)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', key) }
  }, [open])
  const list = pick ? photos.filter((p) => p.badge === pick) : photos
  const choose = (id: string) => { setOpen(false); const go = () => setPick(id); if (document.startViewTransition) document.startViewTransition(() => new Promise<void>((ok) => { go(); requestAnimationFrame(() => ok()) })); else go() }
  return <>
    <div className="photos-top"><h1>Photos</h1>
      <div className="filter" ref={menu}>
        <button type="button" className="pill" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(!open)}><Icon name="filter" size={20} />{groups.find((g) => g.id === pick)?.name || 'Filter'}</button>
        {open && <div className="menu" role="listbox" aria-label="Show photos from">{[{ id: '', name: 'All photos' }, ...groups].map((g) => <button type="button" role="option" aria-selected={g.id === pick} key={g.id} onClick={() => choose(g.id)}>{g.name}{g.id === pick && <Icon name="check" size={19} />}</button>)}</div>}
      </div></div>
    <div className="wall">{list.map((p, i) => <button type="button" key={p.badge + p.src} className={`w${i % 7}`} onClick={() => show(list, i)} aria-label={`Open photo: ${p.caption}`}>
      <Image src={p.src} alt={p.caption} width={800} height={600} sizes="(max-width:900px) 48vw, 400px" loading={i < 6 ? 'eager' : 'lazy'} />{p.caption && <span>{p.caption}</span>}</button>)}</div>
  </>
}
export const PhotoWall = (p: { photos: P[]; groups: { id: string; name: string }[] }) => <Lightbox><Wall {...p} /></Lightbox>
