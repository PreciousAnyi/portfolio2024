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

/** The one colour used for the title, text and buttons on an app page. It falls back to a shade of the page when the chosen one is hard to read. */
export function textOn(page: string, text?: string) {
  if (text && contrast(page, text) >= 4.5) return text
  if (contrast(page, '#ffffff') >= 4.5) return '#ffffff'
  const dark = mix(page, '#000000', 0.78)
  return contrast(page, dark) >= 4.5 ? dark : '#000000'
}
