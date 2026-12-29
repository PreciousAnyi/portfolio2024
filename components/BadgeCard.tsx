import type { Badge } from '@/lib/types'
import { mix } from '@/lib/color'

const bars = [0, 4, 9, 14, 17, 24, 29, 33, 41, 45, 48, 56, 61, 66, 72, 76, 84, 88, 93, 101, 105, 110, 118, 122, 127, 133, 140, 144, 149, 157, 161, 166, 172, 179, 183, 188, 195]
const wide = [2, 3, 1.5, 2, 5, 2, 1.5, 4]
export const Barcode = () => <svg className="barcode" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d={bars.map((x, i) => `M${x} 0h${wide[i % 8]}v30h-${wide[i % 8]}z`).join('')} /></svg>

export function BadgeCard({ b }: { b: Pick<Badge, 'org' | 'role' | 'dates' | 'color'> }) {
  return (
    <span className="badge" style={{ '--c': b.color, '--d': mix(b.color, '#101a14', 0.34) } as React.CSSProperties}>
      <span className="badge-top" /><i className="badge-slot" />
      <span className="badge-face"><img src="/face.webp" alt="" width={98} height={98} draggable={false} /></span>
      <span className="badge-text"><b>{b.role}</b><em>{b.org}</em><small>{b.dates}</small></span>
      <Barcode />
    </span>
  )
}
export function Lanyard({ id, color, length }: { id: string; color: string; length: number }) {
  const d = mix(color, '#101a14', 0.34), m = `m-${id}`, w = `w-${id}`
  return (
    <svg className="lanyard" viewBox={`0 0 60 ${length + 92}`} width={60} height={length + 92} aria-hidden="true">
      <defs><linearGradient id={m} x2="1"><stop stopColor="#8d9492" /><stop offset=".35" stopColor="#fbfcfb" /><stop offset=".7" stopColor="#a9b0ad" /><stop offset="1" stopColor="#777e7b" /></linearGradient>
        <pattern id={w} width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill={color} /><path d="M0 0 8 8M8 0 0 8" stroke={d} strokeWidth="1.6" opacity=".7" /></pattern></defs>
      <rect x="21" y="2" width="18" height="32" rx="9" fill="none" stroke={`url(#${m})`} strokeWidth="3.5" /><rect x="18" y="28" width="24" height="7" rx="3.5" fill={`url(#${m})`} />
      <rect x="20" y="34" width="20" height={length} fill={`url(#${w})`} /><rect x="20" y="34" width="3" height={length} fill="#ffffff40" /><rect x="18" y={length + 30} width="24" height="9" rx="2" fill={`url(#${m})`} />
      <circle cx="30" cy={length + 50} r="13" fill={`url(#${m})`} /><circle cx="30" cy={length + 50} r="5.5" fill="#8b9290" /><circle cx="28.5" cy={length + 48.5} r="2.5" fill="#fff" />
      <path d={`M30 ${length + 63}V${length + 74}`} stroke="#7d8482" strokeWidth="2.5" /><path d={`M20 ${length + 72}H40L46 ${length + 86}H14Z`} fill={`url(#${m})`} /><rect x="22" y={length + 85} width="16" height="14" rx="2" fill="#6f7674" />
    </svg>
  )
}
