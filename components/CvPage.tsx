import { rich } from '@/lib/rich'
import type { Content } from '@/lib/types'

const R = ({ t }: { t: string }) => <>{rich(t).map((x, i) => x.url ? <a key={i} href={x.url} target="_blank" rel="noreferrer">{x.t}</a> : x.t)}</>
export function CvPage({ c, p }: { c: Content['cv']; p: Content['profile'] }) {
  return (
    <article className="cv-page">
      <h1>{p.fullName}</h1><p className="cv-role">{c.title}</p><p>{c.place}</p>
      <p className="cv-links"><a href="https://preciousifeanyi.com">preciousifeanyi.com</a><i>|</i><a href={`mailto:${c.email}`}>{c.email}</a><i>|</i><a href={p.github}>GitHub</a><i>|</i><a href={p.linkedin}>LinkedIn</a></p>
      <section><h2>Professional summary</h2><p><R t={c.summary} /></p></section>
      <section><h2>Work experience</h2>{c.jobs.map((j, i) => <div key={i}><div className="cv-row"><span><b>{j.company},</b> {j.place}, <em>{j.role}</em>{j.kind && ` (${j.kind})`}</span><span>{j.dates}</span></div><ul>{j.points.map((x, n) => <li key={n}><R t={x} /></li>)}</ul></div>)}</section>
      <section><h2>Skills</h2><ul>{c.skills.map((s) => <li key={s.label}><b>{s.label}:</b> {s.value}</li>)}</ul></section>
      <section><h2>Education</h2>{c.education.map((e) => <div className="cv-row" key={e.school}><span><b>{e.school}</b>, <em>{e.detail}</em></span><span>{e.dates}</span></div>)}</section>
      {c.projects.length > 0 && <section><h2>Personal projects</h2>{c.projects.map((x) => <p key={x.name}><b>{x.name}</b> | {x.tech}{x.link && <> | <a href={x.link} target="_blank" rel="noreferrer">{x.linkLabel || 'Link'}</a></>}: <R t={x.text} /></p>)}</section>}
    </article>
  )
}
