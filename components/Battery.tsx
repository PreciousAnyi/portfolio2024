'use client'
import { useEffect, useState } from 'react'

type Cell = EventTarget & { level: number; charging: boolean }
/** Shows the visitor's own battery where the browser shares it. Safari and Firefox never do, so they see a set number. */
export function Battery() {
  const [b, setB] = useState({ level: 0.87, charging: false })
  useEffect(() => {
    let cell: Cell | undefined, gone = false
    const read = () => cell && setB({ level: cell.level, charging: cell.charging })
    ;(navigator as Navigator & { getBattery?: () => Promise<Cell> }).getBattery?.().then((c) => {
      if (gone) return
      cell = c; read(); c.addEventListener('levelchange', read); c.addEventListener('chargingchange', read)
    }).catch(() => {})
    return () => { gone = true; cell?.removeEventListener('levelchange', read); cell?.removeEventListener('chargingchange', read) }
  }, [])
  const n = Math.round(b.level * 100)
  return (
    <span className="battery" aria-hidden="true">{n}%
      <svg width="31" height="15" viewBox="0 0 31 15"><rect x=".75" y=".75" width="26" height="13.5" rx="4.2" fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".5" /><path d="M28.600 5v5c1-.3 1.700-1.300 1.700-2.500S29.600 5.300 28.600 5Z" fill="currentColor" opacity=".5" /><rect x="2.800" y="2.800" width={Math.max(2.5, 21.9 * b.level)} height="9.400" rx="2.400" fill={b.charging ? '#1f9d4d' : n <= 20 ? '#d92d20' : 'currentColor'} /></svg>
    </span>
  )
}
