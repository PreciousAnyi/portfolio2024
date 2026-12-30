'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { passwordOk, signedIn, signIn, signOut, studioReady } from '@/lib/auth'
import { allow, forget, visitor } from '@/lib/limit'
import { readAll, writeAll } from '@/lib/store'
import { content as schema } from '@/lib/types'

export async function login(_: string, form: FormData): Promise<string> {
  if (!studioReady()) return 'No password has been set yet.'
  const key = `login:${await visitor()}`
  if (!allow(key, 6, 15)) return 'Too many tries. Please wait 15 minutes.'
  if (!(await passwordOk(String(form.get('password') || '')))) return 'That password is not right.'
  forget(key)
  await signIn()
  redirect('/studio')
}
export async function logout() { await signOut(); redirect('/studio') }

export async function save(draft: unknown): Promise<{ ok: true; version: number } | { ok: false; error: string }> {
  if (!(await signedIn())) return { ok: false, error: 'You have been signed out. Open Studio in another tab, sign in, then save again here.' }
  const got = schema.safeParse(draft)
  if (!got.success) {
    const i = got.error.issues[0], at = i.path
    const item = at[0] === 'apps' || at[0] === 'badges' ? (draft as { [k: string]: { name?: string; org?: string }[] })[at[0]]?.[at[1] as number] : null
    return { ok: false, error: `${item ? `${item.name || item.org || 'An untitled item'}: ` : ''}check “${[...at].reverse().find((x) => typeof x === 'string')}”. ${i.message}.` }
  }
  const next = got.data
  for (const [what, ids] of [['apps', next.apps], ['badges', next.badges]] as const) if (new Set(ids.map((x) => x.id)).size !== ids.length) return { ok: false, error: `Two ${what} share the same web address.` }
  try {
    if ((await readAll()).version !== next.version) return { ok: false, error: 'This was changed on another device. Reload this page to get the latest, then make your change again.' }
    next.version += 1
    next.trash = next.trash.filter((t) => Date.now() - t.at < 30 * 864e5)
    await writeAll(next)
  } catch (e) { console.error('Studio save failed:', (e as Error).message); return { ok: false, error: 'It could not be saved. Check that storage is connected, then try again.' } }
  revalidatePath('/', 'layout'); revalidatePath('/cv.pdf'); revalidatePath('/sitemap.xml')
  return { ok: true, version: next.version }
}
