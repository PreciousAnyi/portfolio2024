import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { inkOn, textOn } from '@/lib/color'
import { getContent, readPicture } from '@/lib/store'

const ICON = 232

/** The card can only draw PNG, so every icon is turned into one first. */
async function iconPng(src?: string) {
  if (!src) return null
  try {
    const name = path.basename(src)
    const file = src.startsWith('/media/')
      ? await readPicture(name).then((p) => p && new Response(p.body).arrayBuffer()).then((b) => b && Buffer.from(b))
      : src.startsWith('/icons/') ? await readFile(path.join(process.cwd(), 'public', 'icons', name)) : null
    if (!file) return null
    const png = await sharp(file, { density: 300 }).resize(ICON * 2, ICON * 2, { fit: 'cover' }).png().toBuffer()
    return `data:image/png;base64,${png.toString('base64')}`
  } catch (e) { console.error('Share card icon failed:', (e as Error).message); return null }
}

/** The picture shown when an app's link is shared. Kept in the middle, as some chat apps crop it to a square. */
export async function GET(_: Request, { params }: { params: Promise<{ app: string }> }) {
  const { app } = await params
  const a = (await getContent()).apps.find((x) => x.id === app)
  if (!a) return new Response('Not found', { status: 404 })
  const icon = await iconPng(a.icon), ink = textOn(a.page, a.text)
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: a.page, color: ink }}>
      <div style={{ width: ICON, height: ICON, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: ICON * 0.235, background: a.iconColor, color: inkOn(a.iconColor), fontSize: ICON / 2, boxShadow: '0 0 0 2px rgba(255,255,255,.3), 0 18px 44px rgba(0,0,0,.28)' }}>
        {icon ? <img src={icon} alt="" width={ICON} height={ICON} /> : a.name.slice(0, 1)}
      </div>
      <div style={{ marginTop: 34, maxWidth: 1080, fontSize: a.name.length > 18 ? 60 : 84, lineHeight: 1.1, letterSpacing: '-0.02em', textAlign: 'center', WebkitTextStroke: `2.5px ${ink}` }}>{a.name}</div>
      <div style={{ display: 'block', marginTop: 16, maxWidth: 820, fontSize: 32, lineHeight: 1.35, textAlign: 'center', textWrap: 'balance', lineClamp: 3 }}>{a.line}</div>
    </div>,
    // The address changes whenever the card does, so each one can be kept for good
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000' } },
  )
}
