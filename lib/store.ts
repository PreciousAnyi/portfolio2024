import 'server-only'
import { cache } from 'react'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { get, put } from '@vercel/blob'
import { content as schema, type Content } from './types'
import seed from '@/content/default.json'

// Vercel connects by store id with its own short-lived pass; a read-write token works too
const cloud = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN)
const dir = path.join(process.cwd(), '.data')
const FILE = 'content.json'

/** Everything, hidden items included. Studio only. */
export async function readAll(): Promise<Content> {
  let raw: string | null = null
  if (cloud()) {
    const found = await get(FILE, { access: 'private', useCache: false })
    if (found?.stream) raw = await new Response(found.stream as ReadableStream).text()
  } else raw = await readFile(path.join(dir, FILE), 'utf8').catch(() => null)
  return schema.parse(raw ? JSON.parse(raw) : seed)
}

/** What visitors may see. */
export const getContent = cache(async (): Promise<Omit<Content, 'trash'>> => {
  const { trash: _, ...all } = await readAll()
  if (process.env.SHOW_DRAFTS === '1') return all
  // A hidden app takes its number with it
  const apps = all.apps.filter((a) => !a.hidden), stat = apps.some((a) => a.id === all.profile.stat.app) ? all.profile.stat : { value: '', label: '', app: '' }
  return { ...all, profile: { ...all.profile, stat }, apps, badges: all.badges.filter((b) => !b.hidden) }
})

export async function writeAll(next: Content) {
  const body = JSON.stringify(next)
  if (cloud()) { await put(FILE, body, { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 }); return }
  if (process.env.VERCEL) throw new Error('Storage is not connected yet')
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'next.json'), body)
  await rename(path.join(dir, 'next.json'), path.join(dir, FILE))
}

const NAME = /^[0-9a-f-]{36}\.(webp|png|jpg)$/
export const TYPES = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' } as const
export function kindOf(b: Uint8Array): keyof typeof TYPES | null {
  const s = (a: number, n: number) => String.fromCharCode(...b.slice(a, a + n))
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return 'webp'
  if (b[0] === 0x89 && s(1, 3) === 'PNG') return 'png'
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  return null
}
export async function savePicture(bytes: Buffer, kind: keyof typeof TYPES) {
  const name = `${crypto.randomUUID()}.${kind}`
  if (cloud()) await put(`media/${name}`, bytes, { access: 'private', addRandomSuffix: false, contentType: TYPES[kind] })
  else {
    if (process.env.VERCEL) throw new Error('Storage is not connected yet')
    await mkdir(path.join(dir, 'media'), { recursive: true })
    await writeFile(path.join(dir, 'media', name), bytes)
  }
  return `/media/${name}`
}
export async function readPicture(name: string): Promise<{ body: BodyInit; type: string } | null> {
  const ext = name.match(NAME)?.[1] as keyof typeof TYPES | undefined
  if (!ext) return null
  if (cloud()) {
    const found = await get(`media/${name}`, { access: 'private' })
    return found?.stream ? { body: found.stream as ReadableStream, type: TYPES[ext] } : null
  }
  const file = await readFile(path.join(dir, 'media', name)).catch(() => null)
  return file && { body: new Uint8Array(file), type: TYPES[ext] }
}
