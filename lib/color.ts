type RGB = [number, number, number]
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB
const hex = (c: RGB) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t) as RGB) }
export const inkOn = (bg: string) => (contrast(bg, '#ffffff') >= 4.5 ? '#ffffff' : '#15233f')

const far = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) > 90 && contrast(a, b) >= 1.55
/** An icon must never melt into its own page. If the two colours are close, the page moves away from it. */
export function pageColor(page: string, icon: string) {
  if (far(page, icon)) return page
  const light = mix(icon, '#ffffff', 0.84)
  if (far(light, icon)) return light
  return mix(icon, '#15233f', 0.82)
}
