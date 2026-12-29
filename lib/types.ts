import { z } from 'zod'

const text = (max: number) => z.string().trim().max(max)
const id = z.string().regex(/^[a-z0-9-]{1,60}$/, 'Use small letters, numbers and dashes')
const color = z.string().regex(/^#[0-9a-f]{6}$/i)
// Only pictures that live on this site, never someone else's server
const src = z.string().regex(/^\/(icons|shots|sample|media)\/[\w.-]+$|^\/(precious|precious-hd|precious-hd2|face)\.webp$/)
const url = z.string().trim().max(500).refine((v) => /^https:\/\/\S+$/i.test(v), 'Links must start with https://')

export const photo = z.object({ src, caption: text(90) })
export const slide = z.object({ poster: src.optional(), wide: src.optional(), phone: src.optional() })
const pair = z.object({ label: text(40), value: text(120) })

export const app = z.object({
  id, name: text(40).min(1), type: z.enum(['Mobile app', 'Web app', 'PWA']), line: text(240), about: text(2000),
  icon: src.optional(), iconColor: color, page: color, text: color.optional(),
  links: z.array(z.object({ label: text(30).min(1), url })).max(6),
  facts: z.array(pair).max(8), slides: z.array(slide).max(24), hidden: z.boolean(),
  // Added later, so entries saved before then still open
  did: z.array(text(300)).max(12).default([]), shotsNote: text(160).default(''),
})
export const chapter = z.object({ id, title: text(60), text: text(12000), note: text(140), photos: z.array(photo).max(12) })
export const badge = z.object({
  id, org: text(60).min(1), role: text(60), dates: text(60), color,
  facts: z.array(pair).max(5), photo: src.optional(), chapters: z.array(chapter).max(30),
  learnt: z.array(z.object({ title: text(60), text: text(300) })).max(8), again: text(200),
  album: z.array(photo).max(200), hidden: z.boolean(),
})
export const cv = z.object({
  title: text(80), place: text(80), email: text(120), summary: text(1500),
  jobs: z.array(z.object({ company: text(80), place: text(80), role: text(80), kind: text(40), dates: text(40), points: z.array(text(900)).max(14) })).max(20),
  skills: z.array(pair.extend({ value: text(400) })).max(14),
  education: z.array(z.object({ school: text(120), detail: text(160), dates: text(40) })).max(8),
  projects: z.array(z.object({ name: text(80), tech: text(120), linkLabel: text(30), link: z.union([url, z.literal('')]), text: text(700) })).max(12),
})
export const content = z.object({
  version: z.number().int(),
  profile: z.object({
    name: text(40).min(1), fullName: text(80), role: text(60), line: text(120), journey: text(160),
    github: url, linkedin: url,
    stat: z.object({ value: text(12), label: text(60), app: text(60) }),
  }),
  apps: z.array(app).max(80), badges: z.array(badge).max(40), cv,
  trash: z.array(z.object({ at: z.number(), kind: z.enum(['app', 'badge']), item: z.union([app, badge]) })).max(100),
})
export type Photo = z.infer<typeof photo>
export type Slide = z.infer<typeof slide>
export type App = z.infer<typeof app>
export type Chapter = z.infer<typeof chapter>
export type Badge = z.infer<typeof badge>
export type Cv = z.infer<typeof cv>
export type Content = z.infer<typeof content>
