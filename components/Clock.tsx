'use client'
import { useSyncExternalStore } from 'react'

const sub = (f: () => void) => { const t = setInterval(f, 5000); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) } }
const now = () => Math.floor(Date.now() / 60000)
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', ...o })
const time = fmt({ hour: '2-digit', minute: '2-digit' }), long = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), short = fmt({ weekday: 'short', day: 'numeric', month: 'short' })

export function Clock({ show = 'time' }: { show?: 'time' | 'long' | 'short' }) {
  const m = useSyncExternalStore(sub, now, () => 0)
  const d = new Date(m * 60000)
  if (!m) return <span style={{ opacity: 0 }}>{show === 'time' ? '00:00' : 'Today'}</span>
  const parts = show === 'long' ? long.format(d).replace(',', '') : show === 'short' ? short.format(d).replace(',', '') : time.format(d)
  return <time dateTime={d.toISOString()}>{parts}</time>
}
