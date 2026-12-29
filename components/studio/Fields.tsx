'use client'
import { useId, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../Icons'

export const Text = ({ label, value, set, max, area, hint, ph }: { label: string; value: string; set: (v: string) => void; max?: number; area?: number; hint?: string; ph?: string }) => (
  <label className="f"><span>{label}</span>{area ? <textarea rows={area} value={value} maxLength={max} placeholder={ph} onChange={(e) => set(e.target.value)} /> : <input value={value} maxLength={max} placeholder={ph} onChange={(e) => set(e.target.value)} />}{hint && <small>{hint}</small>}</label>
)
export const Color = ({ label, value, set }: { label: string; value: string; set: (v: string) => void }) => <label className="f f-color"><span>{label}</span><input type="color" value={value} onChange={(e) => set(e.target.value)} /></label>
export const Switch = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) => <label className="f-switch"><span>{label}</span><input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} /><i /></label>
export function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) { return <section className="group"><h3>{title}</h3>{note && <p>{note}</p>}<div>{children}</div></section> }

export function move<T>(list: T[], i: number, d: number) { const j = i + d; if (j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]] }
/** Up, down and delete buttons shared by every list. */
export const Tools = ({ i, n, name, up, remove }: { i: number; n: number; name: string; up: (d: number) => void; remove: () => void }) => (
  <span className="row-tools"><button type="button" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => up(-1)}><Icon name="up" size={19} /></button><button type="button" aria-label={`Move ${name} down`} disabled={i === n - 1} onClick={() => up(1)}><Icon name="down" size={19} /></button><button type="button" className="del" aria-label={`Delete ${name}`} onClick={remove}><Icon name="trash" size={19} /></button></span>
)

/** Shrinks a picture on the device first, so uploads are quick and pages stay light. */
async function shrink(file: File, max: number): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new Error('That picture could not be opened. Try a JPG or PNG.') })
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas')
  cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k))
  const g = cv.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, cv.width, cv.height); bmp.close()
  const out = (type: string, q: number) => new Promise<Blob | null>((ok) => cv.toBlob(ok, type, q))
  const webp = await out('image/webp', 0.84)
  if (webp?.type === 'image/webp') return webp
  // Safari cannot make WebP: keep see-through pictures as PNG, the rest as JPG
  const px = g.getImageData(0, 0, cv.width, cv.height).data
  let clear = false; for (let i = 3; i < px.length; i += 4 * 97) if (px[i] < 250) { clear = true; break }
  return (await out(clear ? 'image/png' : 'image/jpeg', 0.86))!
}
export async function upload(file: File, max = 1600): Promise<string> {
  const r = await fetch('/studio/upload', { method: 'POST', body: await shrink(file, max) })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || 'The picture could not be uploaded.')
  return d.src
}
export function Pick({ label, value, set, clear, max, shape = '' }: { label: string; value?: string; set: (src: string) => void; clear?: () => void; max?: number; shape?: string }) {
  const [state, setState] = useState(''), id = useId(), input = useRef<HTMLInputElement>(null)
  const go = async (f?: File) => { if (!f) return; setState('Uploading…'); try { set(await upload(f, max)); setState('') } catch (e) { setState((e as Error).message) } finally { if (input.current) input.current.value = '' } }
  return (
    <div className={`pick ${shape}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); go(e.dataTransfer.files[0]) }}>
      <label htmlFor={id}>{value ? <img src={value} alt="" /> : <Icon name="plus" size={26} />}<b>{label}</b></label>
      <input id={id} ref={input} type="file" accept="image/*" onChange={(e) => go(e.target.files?.[0])} />
      {value && clear && <button type="button" aria-label={`Remove ${label}`} onClick={clear}><Icon name="close" size={14} weight={3} /></button>}
      {state && <small role="status">{state}</small>}
    </div>
  )
}
/** Choose many pictures at once. */
export function PickMany({ label, add }: { label: string; add: (src: string) => void }) {
  const [state, setState] = useState(''), id = useId()
  const go = async (files: File[]) => {
    let bad = ''
    for (const [i, f] of files.entries()) { setState(`Uploading ${i + 1} of ${files.length}…`); try { add(await upload(f)) } catch (e) { bad = (e as Error).message } }
    setState(bad)
  }
  return <div className="pick-many" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); go([...e.dataTransfer.files]) }}><label htmlFor={id}><Icon name="plus" size={20} />{label}</label><input id={id} type="file" accept="image/*" multiple onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ''; go(f) }} />{state && <small role="status">{state}</small>}</div>
}
