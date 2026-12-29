import { inkOn } from '@/lib/color'

export function AppIcon({ src, name = '', color = '#ffffff', className = '' }: { src?: string; name?: string; color?: string; className?: string }) {
  return (
    <span className={`icon ${className}`} style={{ background: color, color: inkOn(color) }}>
      {/* Icons are tiny files already, so they skip the image optimizer */}
      {src ? <img src={src} alt="" width={96} height={96} decoding="async" draggable={false} /> : <b>{name.slice(0, 1)}</b>}
    </span>
  )
}
