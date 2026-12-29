import Image from 'next/image'
import { memo } from 'react'
import type { Face } from '@/lib/pages'
import type { Badge, Photo } from '@/lib/types'
import { BadgeCard } from './BadgeCard'

const Tape = ({ s }: { s?: string }) => <i className={`tape ${s || ''}`} />
const Print = ({ p, r = 0, tape, className = '' }: { p: Photo; r?: number; tape?: string; className?: string }) => (
  <figure className={`print ${className}`} style={{ rotate: `${r}deg` }}>
    <button type="button" className="print-in" data-photo={p.src} aria-label={`Open photo: ${p.caption || 'untitled'}`}><Image src={p.src} alt={p.caption} width={800} height={600} sizes="(max-width:900px) 80vw, 480px" loading="eager" draggable={false} /></button>
    {p.caption && <figcaption>{p.caption}</figcaption>}{tape !== undefined && <Tape s={tape} />}
  </figure>
)
const Note = ({ children, r = 3 }: { children: string; r?: number }) => <aside className="sticky" style={{ rotate: `${r}deg` }}><span>{children}</span></aside>
const Story = ({ t }: { t: string }) => t ? <div className="story">{t.split(/\n+/).map((x, i) => <p key={i}>{x}</p>)}</div> : null
const Clip = () => <svg className="clip" viewBox="0 0 40 100" aria-hidden="true"><path d="M10 30V78A10 10 0 0 0 30 78V18A13 13 0 0 0 4 18V80" fill="none" stroke="#7f8784" strokeWidth="4" strokeLinecap="round" /><path d="M10 30V78A10 10 0 0 0 30 78V18A13 13 0 0 0 4 18V80" fill="none" stroke="#eef1ef" strokeWidth="1.3" strokeLinecap="round" /></svg>

function Inside({ f, b }: { f: Face; b: Badge }) {
  switch (f.kind) {
    case 'badge': return <div className="pg pg-badge">
      <p className="over">My journey</p><h2>{b.org}</h2>
      <div className="pg-badge-row"><div className="pinned"><BadgeCard b={b} /><Tape /></div>
        <div className="pg-side"><dl>{b.facts.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>{b.photo && <Print className="me" p={{ src: b.photo, caption: '' }} r={4} tape="clear" />}</div></div>
    </div>
    case 'open': return <div className="pg pg-open">
      <p className="over">Chapter {f.n}</p><h2>{f.c.title}</h2>
      {f.photo ? <><div className={`stage ${f.note ? 'with-note' : ''}`}><Print p={f.photo} r={f.n % 2 ? -2.2 : 1.6} tape={f.n % 2 ? '' : 'lean'} />{f.note && <Note>{f.note}</Note>}</div><Story t={f.text} /></>
        : <><Story t={f.text} />{f.note && <div className="loose"><Note r={-2}>{f.note}</Note></div>}</>}
    </div>
    case 'more': return <div className="pg pg-more">
      {f.photos.length > 0 && <div className={`collage n${f.photos.length} ${f.note ? 'with-note' : ''}`}>{f.photos.map((p, i) => <Print key={p.src + i} p={p} r={i ? 3 : -3} tape={i ? 'lean' : 'clear'} />)}{f.note && <Note r={-4}>{f.note}</Note>}</div>}
      <Story t={f.text} />{!f.photos.length && f.note && <div className="loose"><Note r={-2}>{f.note}</Note></div>}
    </div>
    case 'learnt': return <div className="pg pg-learnt"><p className="over">{f.from ? 'The last chapter, continued' : 'The last chapter'}</p><h2>What I learnt</h2>
      <ol>{f.items.map((l, i) => <li key={i}><b>{f.from + i + 1}</b><div><h3>{l.title}</h3><p>{l.text}</p></div></li>)}</ol></div>
    case 'thanks': return <div className="pg pg-thanks"><div className="loose"><Note r={-3}>{b.again}</Note><Tape s="clear" /></div>
      <div className="cutout"><i /><Image src="/precious-hd2.webp" alt="Portrait of Precious" width={2340} height={2560} unoptimized loading="eager" draggable={false} /></div></div>
    case 'album': return <div className={`pg pg-album v${f.v % 3} n${f.photos.length}`}>{f.photos.map((p, i) => <Print key={p.src + i} p={p} r={[-1.6, 2, 1.2, -2.2][(i + f.v) % 4]} tape={i === 0 ? '' : undefined} />)}{f.v % 3 === 1 && <Clip />}</div>
    case 'end': return <div className="pg pg-end"><p>Thank you for reading.</p></div>
    default: return null
  }
}
export const BookFace = memo(function BookFace({ f, b, n }: { f: Face; b: Badge; n: number }) {
  if (f.kind === 'cover') return <div className="cloth"><div className="plate"><small>My journey</small><strong>{b.org}</strong><span>{b.role}</span></div></div>
  if (f.kind === 'back') return <div className="cloth"><div className="press">PI</div></div>
  return <div className={`paper ${n % 2 ? 'left' : 'right'}`}><Inside f={f} b={b} /><span className="folio">{n}</span></div>
})
