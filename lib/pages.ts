import type { Badge, Chapter, Photo } from './types'

export type Face =
  | { kind: 'cover' } | { kind: 'badge' } | { kind: 'learnt'; from: number; items: Badge['learnt'] } | { kind: 'thanks' } | { kind: 'end' } | { kind: 'back' }
  | { kind: 'open'; n: number; c: Chapter; text: string; photo?: Photo; note?: string }
  | { kind: 'more'; n: number; c: Chapter; text: string; photos: Photo[]; note?: string }
  | { kind: 'album'; photos: Photo[]; v: number }
export type Section = { label: string; face: number }

/** Cuts a story at the end of a sentence so it can carry on over the page. */
function cut(text: string, room: number): [string, string] {
  if (text.length <= room) return [text, '']
  const head = text.slice(0, room)
  const stop = Math.max(head.lastIndexOf('\n'), ...['. ', '! ', '? ', '.” ', '." '].map((s) => { const i = head.lastIndexOf(s); return i < 0 ? -1 : i + s.length - 1 }))
  const at = stop > room * 0.45 ? stop : head.lastIndexOf(' ')
  const end = at > 0 ? at : room
  return [text.slice(0, end).trimEnd(), text.slice(end).trimStart()]
}
function learntPages(b: Badge, phone: boolean, tall: number): Face[] {
  const out: Face[] = [], line = phone ? 34 : 46
  let space = 0
  b.learnt.forEach((l, i) => {
    const need = (phone ? 62 : 72) + Math.ceil(l.text.length / line) * 26 + Math.floor(l.title.length / (line - 10)) * 25
    let page = out[out.length - 1]
    if (!page || page.kind !== 'learnt' || need > space) { page = { kind: 'learnt', from: i, items: [] }; out.push(page); space = phone ? tall - 170 : 460 }
    if (page.kind === 'learnt') page.items.push(l)
    space -= need
  })
  return out
}
/** Line breaks take room too, so they count as part of a line. */
const room = (text: string, base: number) => Math.max(80, base - (text.slice(0, base).match(/\n/g)?.length || 0) * 26)

export function facesOf(b: Badge, phone: boolean, tall: number): { faces: Face[]; sections: Section[] } {
  const faces: Face[] = [{ kind: 'cover' }, { kind: 'badge' }]
  const sections: Section[] = [{ label: 'The badge', face: 1 }]
  const size = phone ? { photo: 185, bare: 500, two: 165, one: 225, full: 620 } : { photo: 250, bare: 780, two: 240, one: 310, full: 920 }
  // Shorter phones hold fewer words on a page
  if (phone) for (const k of Object.keys(size) as (keyof typeof size)[]) size[k] = Math.max(80, Math.round(size[k] + (tall - 576) * (k === 'bare' || k === 'full' ? 1.1 : 0.55)))
  b.chapters.forEach((c, i) => {
    sections.push({ label: c.title || `Chapter ${i + 1}`, face: faces.length })
    const left = [...c.photos], first = left.shift()
    // The note sits beside a single photo, or waits for the next page
    const alone = !left.length
    let [now, rest] = cut(c.text, room(c.text, (first ? size.photo : size.bare) - (c.title.length > (phone ? 19 : 24) ? 45 : 0)))
    faces.push({ kind: 'open', n: i + 1, c, text: now, photo: first, note: alone ? c.note : undefined })
    let note = alone ? undefined : c.note || undefined
    while (rest || left.length) {
      const photos = left.splice(0, 2);
      [now, rest] = cut(rest, room(rest, photos.length === 2 ? size.two : photos.length ? size.one : size.full))
      faces.push({ kind: 'more', n: i + 1, c, text: now, photos, note }); note = undefined
    }
  })
  if (b.learnt.length) { sections.push({ label: 'What I learnt', face: faces.length }); faces.push(...learntPages(b, phone, tall)) }
  if (b.again) faces.push({ kind: 'thanks' })
  if (b.album.length) {
    sections.push({ label: 'Photos', face: faces.length })
    const list = [...b.album]
    for (let v = 0; list.length; v++) faces.push({ kind: 'album', photos: list.splice(0, list.length === 4 ? 4 : 3), v })
  }
  if (faces.length % 2 === 0) faces.push({ kind: 'end' })
  faces.push({ kind: 'back' })
  return { faces, sections }
}
