import 'server-only'
import { headers } from 'next/headers'

const hits = new Map<string, number[]>()
/** Counts tries per visitor. Kept in memory, so it slows guessing without needing a database. */
export function allow(key: string, max: number, minutes: number) {
  const now = Date.now()
  const recent = (hits.get(key) || []).filter((t) => now - t < minutes * 60000)
  if (hits.size > 5000) hits.clear()
  if (recent.length >= max) { hits.set(key, recent); return false }
  hits.set(key, [...recent, now])
  return true
}
export const forget = (key: string) => hits.delete(key)
export async function visitor() {
  const h = await headers()
  return (h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'local').trim()
}
