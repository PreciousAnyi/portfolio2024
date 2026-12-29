/** Splits "text with a [link](https://…)" into plain and linked parts. */
export function rich(s: string): { t: string; url?: string }[] {
  const out: { t: string; url?: string }[] = []
  let at = 0
  for (const m of s.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)) { if (m.index > at) out.push({ t: s.slice(at, m.index) }); out.push({ t: m[1], url: m[2] }); at = m.index + m[0].length }
  if (at < s.length) out.push({ t: s.slice(at) })
  return out
}
