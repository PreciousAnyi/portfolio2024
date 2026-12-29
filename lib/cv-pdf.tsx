import { Document, Font, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { rich } from './rich'
import type { Content } from './types'

Font.registerHyphenationCallback((w) => [w])
const s = StyleSheet.create({
  page: { fontFamily: 'Times-Roman', fontSize: 10.5, lineHeight: 1.28, paddingVertical: 35, paddingHorizontal: 45 },
  h1: { fontSize: 20, lineHeight: 1.2 }, role: { fontSize: 12 }, link: { color: '#1155cc' },
  sec: { borderTopWidth: 0.75, borderTopColor: '#888', marginTop: 9, paddingTop: 7 },
  h2: { fontFamily: 'Times-Bold', fontSize: 11, marginBottom: 4 }, b: { fontFamily: 'Times-Bold' }, i: { fontFamily: 'Times-Italic' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 14 }, li: { flexDirection: 'row', paddingLeft: 12, marginTop: 1.5 }, dot: { width: 13 },
})
// The built-in Times font has no curly or long marks outside this set, so swap the few that would go missing
const safe = (t: string) => t.replace(/[‐‑]/g, '-').replace(/₦/g, 'NGN ').replace(/[^\x20-\x7E\u00A0-\u00FF‘’“”–—•…€]/g, '')
const R = ({ t }: { t: string }) => <>{rich(t).map((x, i) => x.url ? <Link key={i} src={x.url} style={s.link}>{safe(x.t)}</Link> : safe(x.t))}</>
const Item = ({ children }: { children: React.ReactNode }) => <View style={s.li} wrap={false}><Text style={s.dot}>•</Text><Text style={{ flex: 1 }}>{children}</Text></View>
const Head = ({ children }: { children: string }) => <Text style={s.h2} minPresenceAhead={40}>{children.toUpperCase()}</Text>

export function CvPdf({ c, p }: { c: Content['cv']; p: Content['profile'] }) {
  return (
    <Document title={`${p.fullName} CV`} author={p.fullName} subject={c.title} language="en">
      <Page size="A4" style={s.page}>
        <Text style={s.h1}>{safe(p.fullName)}</Text><Text style={s.role}>{safe(c.title)}</Text><Text>{safe(c.place)}</Text>
        <Text><Link style={s.link} src="https://preciousifeanyi.com">preciousifeanyi.com</Link>{'  |  '}<Link style={s.link} src={`mailto:${c.email}`}>{c.email}</Link>{'  |  '}<Link style={s.link} src={p.github}>GitHub</Link>{'  |  '}<Link style={s.link} src={p.linkedin}>LinkedIn</Link></Text>
        <View style={s.sec}><Head>Professional summary</Head><Text><R t={c.summary} /></Text></View>
        <View style={s.sec}><Head>Work experience</Head>{c.jobs.map((j, i) => <View key={i} style={{ marginTop: i ? 7 : 0 }}><View style={s.row} minPresenceAhead={30} wrap={false}><Text style={{ flex: 1 }}><Text style={s.b}>{safe(j.company)},</Text> {safe(j.place)}, <Text style={s.i}>{safe(j.role)}</Text>{j.kind ? ` (${safe(j.kind)})` : ''}</Text><Text>{safe(j.dates)}</Text></View>{j.points.map((x, n) => <Item key={n}><R t={x} /></Item>)}</View>)}</View>
        <View style={s.sec}><Head>Skills</Head>{c.skills.map((x, i) => <Item key={i}><Text style={s.b}>{safe(x.label)}:</Text> {safe(x.value)}</Item>)}</View>
        <View style={s.sec} wrap={false}><Head>Education</Head>{c.education.map((e, i) => <View key={i} style={s.row}><Text><Text style={s.b}>{safe(e.school)}</Text>, <Text style={s.i}>{safe(e.detail)}</Text></Text><Text>{safe(e.dates)}</Text></View>)}</View>
        {c.projects.length > 0 && <View style={s.sec}><Head>Personal projects</Head>{c.projects.map((x, i) => <Text key={i} wrap={false} style={{ marginTop: i ? 6 : 0 }}><Text style={s.b}>{safe(x.name)}</Text> | {safe(x.tech)}{x.link ? <> | <Link src={x.link} style={s.link}>{safe(x.linkLabel || 'Link')}</Link></> : ''}: <R t={x.text} /></Text>)}</View>}
      </Page>
    </Document>
  )
}
