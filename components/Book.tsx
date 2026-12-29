'use client'
import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { facesOf } from '@/lib/pages'
import type { Badge } from '@/lib/types'
import { BookFace } from './BookFace'
import { Icon } from './Icons'
import { Lightbox, useLightbox, type Shot } from './Lightbox'

type Flip = { lo: number; hi: number; from: number }
type Size = { w: number; h: number; phone: boolean }
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)

function measure(strips: number): Size {
  const vw = innerWidth, vh = innerHeight, phone = vw < 900
  if (phone) { const w = Math.floor(Math.min(vw - 30, 520, (vh - 172) / 1.45) / strips) * strips; return { w, h: Math.round(Math.min(vh - 172, w * 1.9)), phone } }
  const h = Math.min(vh - 190, (vw - 260) / 2 / 0.87, 760), w = Math.floor((h * 0.87) / strips) * strips
  return { w, h: Math.round(w / 0.87), phone }
}

let audio: AudioContext | undefined
/** A soft paper rustle, made on the spot so there is no sound file to download. */
function rustle() {
  audio ??= new AudioContext()
  const len = 0.42, rate = audio.sampleRate, buf = audio.createBuffer(1, rate * len, rate), d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) { const t = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 2 * (0.55 + 0.45 * Math.sin(t * 60 + Math.random())) }
  const src = audio.createBufferSource(), band = audio.createBiquadFilter(), vol = audio.createGain()
  src.buffer = buf; band.type = 'bandpass'; band.Q.value = 0.7; band.frequency.setValueAtTime(1500, audio.currentTime); band.frequency.linearRampToValueAtTime(4200, audio.currentTime + len); vol.gain.value = 0.16
  src.connect(band).connect(vol).connect(audio.destination); src.start()
}

function Inner({ badge, onClose }: { badge: Badge; onClose?: () => void }) {
  const [size, setSize] = useState<Size | null>(null)
  const N = size?.phone ? 9 : 12
  useLayout(() => {
    const fit = () => setSize((o) => { const n = measure(innerWidth < 900 ? 9 : 12); return o && o.w === n.w && Math.abs(o.h - n.h) < (n.phone ? 90 : 1) ? o : n })
    fit(); addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
  const phone = !!size?.phone
  const { faces, sections } = useMemo(() => {
    const all = facesOf(badge, phone, size ? size.h / (size.w / 356) : 576)
    return phone ? { ...all, faces: all.faces.filter((f) => f.kind !== 'end') } : all
  }, [badge, phone, size])
  const last = phone ? faces.length - 1 : faces.length / 2
  // A phone shows one page at a time; only the closed back cover is a left-hand face there
  const left = (k: number) => (phone ? (k === last ? k : -1) : k <= 0 ? -1 : 2 * k - 1)
  const right = (k: number) => (phone ? (k === last ? -1 : k) : 2 * k < faces.length ? 2 * k : -1)
  const spreadOf = useCallback((face: number) => (phone ? face : Math.ceil(face / 2)), [phone])

  const [cur, setCur] = useState(0)
  const [flip, setFlip] = useState<Flip | null>(null)
  const [sound, setSound] = useState(false)
  const [menu, setMenu] = useState(false)
  const live = useRef({ cur: 0, flip: null as Flip | null, p: 0, v: 0, goal: 0, held: false, raf: 0, t: 0, soft: 1 })
  const book = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null)
  const show = useLightbox()

  // Keep the reader on the same page when the phone is turned
  useEffect(() => { live.current.cur = Math.min(live.current.cur, last); setCur(live.current.cur) }, [last])

  /** Bends the page: each strip turns a little later than the one nearer the edge, so the paper curls. */
  const paint = useCallback(() => {
    const L = live.current, el = book.current
    if (!el || !size) return
    const p = clamp(L.p, 0, 1), f = L.flip
    const rest = (k: number) => (phone ? 0 : k === 0 ? -size.w / 2 : k === last ? size.w / 2 : 0)
    // On a phone the book slides across as its back cover closes, so the cover lands in the middle
    const slide = phone && f?.hi === last ? size.w * ease(p) : 0
    el.style.setProperty('--x', `${f ? rest(f.lo) + (rest(f.hi) - rest(f.lo)) * ease(p) + slide : rest(L.cur)}px`)
    if (!f) return
    const strips = el.querySelectorAll<HTMLElement>('.strip'), n = strips.length, w = size.w / n, lag = n === 1 ? 0 : 0.36
    let x = 0, z = 0.6, was = 0
    const angle = (i: number) => Math.PI * ease(clamp(p * (1 + lag) - lag * (1 - (n === 1 ? 1 : i / (n - 1)))))
    const shade = (skin: HTMLElement, l: number, r: number) => { const [a, b] = skin.lastElementChild!.children as unknown as HTMLElement[]; a.style.opacity = l.toFixed(3); b.style.opacity = r.toFixed(3) }
    strips.forEach((s, i) => {
      const a = angle(i)
      s.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${(-a * 57.29578).toFixed(2)}deg)`
      const [front, back] = s.children as unknown as HTMLElement[]
      // Shade runs smoothly from one strip into the next, so no seams show
      const near = i ? (was + a) / 2 : a, far = i < n - 1 ? (a + angle(i + 1)) / 2 : a; was = a
      const front2 = (q: number) => Math.sin(Math.min(q, Math.PI / 2)) * 0.34, back2 = (q: number) => Math.sin(q) * 0.26
      shade(front, front2(near), front2(far)); shade(back, back2(far), back2(near))
      x += w * Math.cos(a); z += w * Math.sin(a)
    })
    el.style.setProperty('--cast-r', (Math.sin(Math.PI * clamp(p * 1.15)) * 0.55).toFixed(3))
    el.style.setProperty('--cast-l', (Math.sin(Math.PI * clamp(p * 1.2 - 0.2)) * 0.5).toFixed(3))
  }, [size, phone, last])
  useLayout(paint)

  const settle = useCallback(() => {
    const L = live.current, f = L.flip
    cancelAnimationFrame(L.raf); L.raf = 0
    if (!f) return
    L.cur = L.goal > 0.5 ? f.hi : f.lo; L.flip = null
    flushSync(() => { setCur(L.cur); setFlip(null) })
  }, [])
  const tick = useCallback((t: number) => {
    const L = live.current, dt = Math.min(0.032, (t - (L.t || t - 16)) / 1000); L.t = t
    // Stiff while the finger holds the page, looser once it falls
    const k = L.held ? 520 : 62 * L.soft, c = L.held ? 40 : 13.5 * Math.sqrt(L.soft)
    for (let i = 0; i < 2; i++) { L.v += (k * (L.goal - L.p) - c * L.v) * (dt / 2); L.p += L.v * (dt / 2) }
    paint()
    if (!L.held && Math.abs(L.goal - L.p) < 0.004 && Math.abs(L.v) < 0.05) { { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(6) } settle(); return }
    L.raf = requestAnimationFrame(tick)
  }, [paint, settle])
  const run = useCallback(() => { const L = live.current; if (!L.raf) { L.t = 0; L.raf = requestAnimationFrame(tick) } }, [tick])

  const lift = useCallback((to: number) => {
    const L = live.current
    if (L.flip) settle()
    to = clamp(to, 0, last)
    if (to === L.cur) return false
    const f = { lo: Math.min(L.cur, to), hi: Math.max(L.cur, to), from: L.cur }
    L.flip = f; L.p = to > L.cur ? 0 : 1; L.v = 0; L.goal = L.p
    flushSync(() => setFlip(f))
    return true
  }, [last, settle])
  const turn = useCallback((to: number, soft = 1) => {
    const L = live.current, forward = to > L.cur
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { L.cur = clamp(to, 0, last); setCur(L.cur); return }
    if (!lift(to)) return
    L.goal = forward ? 1 : 0; L.soft = soft
    if (sound) rustle()
    run()
  }, [last, lift, run, sound])
  const step = useCallback((d: number) => { const L = live.current; const base = L.flip ? (L.goal > 0.5 ? L.flip.hi : L.flip.lo) : L.cur; if (L.flip) settle(); turn(base + d) }, [settle, turn])

  // The cover opens by itself once the badge has landed on it
  const opened = useRef(false)
  useEffect(() => {
    if (!size || opened.current) return
    const t = setTimeout(() => { opened.current = true; if (live.current.cur === 0 && !live.current.flip) turn(1, 0.42) }, 950)
    return () => clearTimeout(t)
  }, [size, turn])
  useEffect(() => () => cancelAnimationFrame(live.current.raf), [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('dialog')) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); step(1) }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1) }
      if (e.key === 'Escape') setMenu(false)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [step])

  // Two-finger swipes on a trackpad turn pages as well
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let sum = 0, quiet = 0, spent = false
    const on = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      clearTimeout(quiet); quiet = window.setTimeout(() => { sum = 0; spent = false }, 130)
      if (spent) return
      sum += e.deltaX
      if (Math.abs(sum) > 55) { spent = true; step(Math.sign(sum)) }
    }
    el.addEventListener('wheel', on, { passive: false })
    return () => { el.removeEventListener('wheel', on); clearTimeout(quiet) }
  }, [step])

  const hand = useRef<{ x: number; y: number; dir: number; lastX: number; lastT: number; v: number; id: number } | null>(null)
  const drop = (e: React.PointerEvent, cancel = false) => {
    const h = hand.current, L = live.current; hand.current = null
    if (!h?.dir) return
    if (h.dir === 9) { book.current!.style.translate = ''; return }
    L.held = false; L.soft = 1
    const toNext = cancel ? L.p > 0.5 : Math.abs(h.v) > 0.35 ? h.v < 0 : L.p > (h.dir > 0 ? 0.38 : 0.62)
    L.goal = toNext ? 1 : 0; L.v += clamp(-h.v * 2.2, -5, 5)
    if (sound) rustle()
    run(); e.preventDefault()
  }
  const album = useMemo<Shot[]>(() => { const s = [...(badge.photo ? [{ src: badge.photo, caption: badge.role }] : []), ...badge.chapters.flatMap((c) => c.photos), ...badge.album]; return s.filter((x, i) => s.findIndex((y) => y.src === x.src) === i) }, [badge])
  const swiped = useRef(false)

  const face = (i: number) => (i >= 0 && faces[i] ? <BookFace f={faces[i]} b={badge} n={i} /> : null)
  const L = flip ? left(flip.lo) : left(cur), R = flip ? right(flip.hi) : right(cur)
  const rigid = flip && (flip.lo === 0 || flip.hi === last)
  const at = flip ? (flip.from === flip.lo ? flip.hi : flip.lo) : cur
  const here = sections.findLastIndex((s) => spreadOf(s.face) <= at)
  // Pages next door are kept ready so their pictures are loaded before the paper lifts
  const near = size ? [...new Set([left(cur - 1), right(cur - 1), left(cur + 1), right(cur + 1)])].filter((i) => i > 0 && i !== L && i !== R) : []
  const s = size && { '--w': `${size.w}px`, '--h': `${size.h}px`, '--u': `${size.w / (phone ? 356 : 588)}px`, '--fit': phone ? clamp((size.h / (size.w / 356) - 306) / 270, 0.6, 1) : 1, '--done': clamp(at / last), '--k': (size.w / (phone ? 356 : 588)) * (phone ? 1 : 1.04) } as React.CSSProperties

  return (
    <div className={`reader ${phone ? 'is-phone' : ''}`} style={s || undefined}>
      <div className="reader-top">{onClose ? <button type="button" className="pill soft" onClick={onClose}><Icon name="back" size={19} />Back to editing</button> : <Link className="pill soft" href="/leader" transitionTypes={['open']}><Icon name="back" size={19} />My journey</Link>}
        <button type="button" className="pill soft square" aria-pressed={sound} aria-label={sound ? 'Turn page sound off' : 'Turn page sound on'} onClick={() => { setSound(!sound); if (!sound) rustle() }}><Icon name={sound ? 'sound' : 'mute'} size={20} /></button></div>
      <div className="stage3d" ref={stage}
        onPointerDown={(e) => { if (e.button === 0 && e.isPrimary) { swiped.current = false; hand.current = { x: e.clientX, y: e.clientY, dir: 0, lastX: e.clientX, lastT: e.timeStamp, v: 0, id: e.pointerId } } }}
        onPointerMove={(e) => {
          const h = hand.current, M = live.current
          if (!h || !size || e.pointerId !== h.id) return
          const dx = e.clientX - h.x
          if (!h.dir) {
            if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - h.y) * 1.2) return
            swiped.current = true; e.currentTarget.setPointerCapture(h.id)
            h.dir = dx < 0 ? 1 : -1; h.x = e.clientX
            if (!lift((M.flip ? (M.goal > 0.5 ? M.flip.hi : M.flip.lo) : M.cur) + h.dir)) h.dir = 9
            else { M.held = true; run() }
            return
          }
          h.v = 0.65 * h.v + 0.35 * ((e.clientX - h.lastX) / Math.max(1, e.timeStamp - h.lastT)); h.lastX = e.clientX; h.lastT = e.timeStamp
          if (h.dir === 9) { book.current!.style.translate = `${dx * 0.16}px`; return }
          // The page edge stays under the finger
          const c = clamp((2 * Math.abs(dx > 0 === h.dir < 0 ? dx : 0)) / (size.w * (phone ? 1.15 : 1.8)), 0, 2)
          const q = Math.acos(1 - c) / Math.PI
          M.goal = h.dir > 0 ? q : 1 - q
        }}
        onPointerUp={(e) => drop(e)} onPointerCancel={(e) => drop(e, true)}
        onClick={(e) => {
          if (swiped.current || !size) return
          const pic = (e.target as HTMLElement).closest<HTMLElement>('[data-photo]')
          if (pic) { show(album, Math.max(0, album.findIndex((a) => a.src === pic.dataset.photo))); return }
          const r = book.current!.getBoundingClientRect()
          if (!phone && (e.clientX < r.left - 20 || e.clientX > r.right + 20)) return
          step(cur === last ? -1 : phone ? (e.clientX > innerWidth * 0.35 ? 1 : -1) : cur === 0 || e.clientX > innerWidth / 2 ? 1 : -1)
        }}>
        {size && (
            <div className="book" ref={book} data-turning={flip ? '' : undefined} role="group" aria-roledescription="book" aria-label={`${badge.org} scrapbook, page ${at + 1} of ${last + 1}`}>
              {L >= 0 && <div className="side l">{faces[L].kind !== 'back' && <><i className="board" /><i className="edges" /></>}{face(L)}<i className="cast" /></div>}
              {R >= 0 && <div className="side r">{faces[R].kind !== 'cover' && <><i className="board" /><i className="edges" /></>}{face(R)}<i className="cast" /></div>}
              {flip && <div className="leaf" aria-hidden="true" inert>
                {Array.from({ length: rigid ? 1 : N }, (_, i) => { const n = rigid ? 1 : N, w = size.w / n; return (
                  <div className={`strip ${rigid ? 'rigid' : ''}`} key={i} style={{ width: w + (i < n - 1 ? 0.7 : 0) }}>
                    <div className="skin"><div className="slip" style={{ left: -i * w }}>{flip.hi === last && <i className="board" />}{face(right(flip.lo))}</div><i className="dim"><b /><b /></i></div>
                    <div className="skin flipside"><div className="slip" style={{ left: -(size.w - (i + 1) * w) }}>{phone && flip.hi !== last ? <div className={flip.lo === 0 ? 'cloth' : 'paper left blank'} /> : <>{rigid && flip.lo === 0 && <i className="board" />}{face(left(flip.hi))}</>}</div><i className="dim"><b /><b /></i></div>
                  </div>) })}
              </div>}
              {!phone && cur > 0 && cur < last && <i className="ribbon" />}
              {cur < last && cur > 0 && !flip && <i className="corner" />}
            </div>
        )}
        {near.map((i) => <div className="ready" key={i} aria-hidden="true" inert>{face(i)}</div>)}
      </div>
      {size && !phone && <><button type="button" className="round book-prev" aria-label="Previous page" disabled={at === 0} onClick={() => step(-1)}><Icon name="back" /></button>
        <button type="button" className="round book-next" aria-label="Next page" disabled={at === last} onClick={() => step(1)}><Icon name="next" /></button></>}
      {size && <div className="reader-foot">
        {phone ? <><button type="button" className="round" aria-label="Previous page" disabled={at === 0} onClick={() => step(-1)}><Icon name="back" /></button>
          <button type="button" className="here" aria-expanded={menu} onClick={() => setMenu(!menu)}><b>{at === 0 || at === last ? badge.org : sections[here]?.label}</b><span>{at === 0 ? 'Cover' : at === last ? 'Back cover' : `Page ${at} of ${last - 1}`}</span><i><u style={{ transform: `scaleX(${at / last})` }} /></i></button>
          <button type="button" className="round" aria-label="Next page" disabled={at === last} onClick={() => step(1)}><Icon name="next" /></button></>
          : <nav className="tabs" aria-label="Chapters">{sections.map((x, i) => <button type="button" key={i} aria-current={i === here && at > 0 ? 'true' : undefined} onClick={() => turn(spreadOf(x.face))}>{x.label}</button>)}</nav>}
      </div>}
      {phone && menu && <div className="contents" onClick={() => setMenu(false)}><nav aria-label="Chapters"><h2>{badge.org}</h2>{sections.map((x, i) => <button type="button" key={i} aria-current={i === here ? 'true' : undefined} onClick={() => turn(spreadOf(x.face))}><span>{x.label}</span><em>{x.face}</em></button>)}</nav></div>}
    </div>
  )
}
export const Book = (p: { badge: Badge; onClose?: () => void }) => <Lightbox><Inner {...p} /></Lightbox>
