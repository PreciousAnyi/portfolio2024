'use client'
import Image from 'next/image'
import type { Slide } from '@/lib/types'
import { Lightbox, useLightbox, type Shot } from './Lightbox'
import { Rail } from './Rail'

function Row({ slides, name }: { slides: Slide[]; name: string }) {
  const show = useLightbox()
  const all: Shot[] = slides.flatMap((s) => [s.poster, s.wide, s.phone].filter((x) => !!x).map((src) => ({ src: src! })))
  const tap = (src: string) => () => show(all, all.findIndex((a) => a.src === src))
  const pair = slides.some((s) => s.wide)
  return (
    <Rail label={`Pictures of ${name}`} className={pair ? 'slides pairs' : 'slides'}>
      {slides.map((s, i) => s.poster ? (
        <button type="button" key={i} className="poster" onClick={tap(s.poster)} aria-label={`Open picture ${i + 1} of ${name}`}>
          <Image src={s.poster} alt="" width={600} height={1300} sizes="(max-width:900px) 60vw, 300px" loading={i < 3 ? 'eager' : 'lazy'} draggable={false} /></button>
      ) : (
        <div className={`devices ${s.wide ? (s.phone ? 'both' : '') : 'solo'}`} key={i}>
          {s.wide && <button type="button" className="laptop" onClick={tap(s.wide)} aria-label={`${name} on a laptop, picture ${i + 1}`}><span><Image src={s.wide} alt="" width={1600} height={1000} sizes="(max-width:900px) 86vw, 700px" loading={i ? 'lazy' : 'eager'} draggable={false} /></span></button>}
          {s.phone && <button type="button" className="phone" onClick={tap(s.phone)} aria-label={`${name} on a phone, picture ${i + 1}`}><Image src={s.phone} alt="" width={780} height={1600} sizes="230px" loading={i < 3 ? 'eager' : 'lazy'} draggable={false} /></button>}
        </div>
      ))}
    </Rail>
  )
}
export const Slides = (p: { slides: Slide[]; name: string }) => <Lightbox><Row {...p} /></Lightbox>
