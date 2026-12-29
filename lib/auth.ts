import 'server-only'
import { createHmac, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { cookies } from 'next/headers'

const COOKIE = 'studio'
const WEEK = 7 * 24 * 3600
const derive = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>
const env = () => ({ hash: process.env.STUDIO_PASSWORD_HASH || '', secret: process.env.STUDIO_SECRET || '' })

export const studioReady = () => /^[0-9a-f]{32}:[0-9a-f]{128}$/.test(env().hash) && env().secret.length >= 32

export async function passwordOk(password: string) {
  if (!studioReady() || !password || password.length > 200) return false
  const [salt, key] = env().hash.split(':').map((v) => Buffer.from(v, 'hex'))
  return timingSafeEqual(await derive(password, salt, 64), key)
}
// The password hash is part of the signature, so changing the password signs every device out.
const sign = (exp: string) => createHmac('sha256', env().secret).update(`${exp}.${env().hash}`).digest()

export async function signIn() {
  const exp = String(Math.floor(Date.now() / 1000) + WEEK)
  ;(await cookies()).set(COOKIE, `${exp}.${sign(exp).toString('hex')}`, {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: WEEK,
  })
}
export const signOut = async () => { (await cookies()).delete(COOKIE) }

export async function signedIn() {
  if (!studioReady()) return false
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value || '').split('.')
  if (!/^\d{10}$/.test(exp || '') || !/^[0-9a-f]{64}$/.test(mac || '') || Number(exp) * 1000 < Date.now()) return false
  return timingSafeEqual(Buffer.from(mac, 'hex'), sign(exp))
}
