'use client'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { logout, save } from '@/app/studio/actions'
import { textOn } from '@/lib/color'
import type { App, Badge, Content } from '@/lib/types'
import { AppIcon } from '../AppIcon'
import { BadgeCard } from '../BadgeCard'
import { Icon } from '../Icons'
import { Color, Group, move, Pick, PickMany, Switch, Text, Tools } from './Fields'

const Book = dynamic(() => import('../Book').then((m) => m.Book), { ssr: false })
type Edit = (fn: (c: Content) => void) => void
type Tab = 'apps' | 'badges' | 'cv' | 'about' | 'trash'
const tabs: { k: Tab; t: string }[] = [{ k: 'apps', t: 'Apps' }, { k: 'badges', t: 'My journey' }, { k: 'cv', t: 'CV' }, { k: 'about', t: 'About me' }, { k: 'trash', t: 'Deleted' }]
const slug = (name: string, taken: string[]) => { const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'new'; let id = base; for (let i = 2; taken.includes(id); i++) id = `${base}-${i}`; return id }
const uid = () => Math.random().toString(36).slice(2, 10)

export function Studio({ start }: { start: Content }) {
  const [c, setC] = useState(start), [tab, setTab] = useState<Tab>('apps'), [open, setOpen] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false), [state, setState] = useState<{ t: string; bad?: boolean }>({ t: '' }), [busy, setBusy] = useState(false)
  const live = useRef(c), edits = useRef(0)
  const edit: Edit = useCallback((fn) => { const n = structuredClone(live.current); fn(n); live.current = n; edits.current++; setC(n); setDirty(true); setState({ t: '' }) }, [])
  const doSave = async () => {
    setBusy(true); setState({ t: 'Saving…' })
    const mark = edits.current
    const r = await save(live.current).catch(() => ({ ok: false as const, error: 'No connection. Your changes are still here, so try again.' }))
    setBusy(false)
    if (!r.ok) return setState({ t: r.error, bad: true })
    live.current = { ...live.current, version: r.version }; setC(live.current)
    if (edits.current === mark) setDirty(false)
    setState({ t: 'Saved. Your site is updated.' })
  }
  const saver = useRef(doSave); useEffect(() => { saver.current = doSave })
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault() }
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); if (dirty) saver.current() } }
    addEventListener('beforeunload', leave); addEventListener('keydown', key)
    return () => { removeEventListener('beforeunload', leave); removeEventListener('keydown', key) }
  }, [dirty])
  const show = (t: Tab, id: string | null = null) => { setTab(t); setOpen(id); scrollTo(0, 0) }

  const addApp = () => {
    const id = slug('New app', [...c.apps.map((a) => a.id), ...c.trash.map((t) => t.item.id)])
    edit((d) => d.apps.unshift({ id, name: 'New app', type: 'Web app', line: '', about: '', iconColor: '#1f6fe5', page: '#1f6fe5', text: '#ffffff', links: [], facts: [{ label: 'Built', value: '' }, { label: 'Status', value: '' }, { label: 'My role', value: '' }, { label: 'Built with', value: '' }], did: [], shotsNote: '', slides: [], hidden: true })); show('apps', id)
  }
  const addBadge = () => {
    const id = slug('New badge', [...c.badges.map((a) => a.id), ...c.trash.map((t) => t.item.id)])
    edit((d) => d.badges.push({ id, org: 'New badge', role: '', dates: '', color: '#2f6b4f', facts: [{ label: 'Role', value: '' }, { label: 'When', value: '' }, { label: 'Where', value: '' }], photo: '/precious-hd2.webp', chapters: [{ id: uid(), title: 'How it started', text: '', note: '', photos: [] }], learnt: [], again: '', album: [], hidden: true })); show('badges', id)
  }
  const remove = (kind: 'app' | 'badge', id: string) => {
    edit((d) => { const list = (kind === 'app' ? d.apps : d.badges) as { id: string }[]; const i = list.findIndex((x) => x.id === id); if (i < 0) return; const [item] = list.splice(i, 1); d.trash = [{ at: Date.now(), kind, item: item as App }, ...d.trash].slice(0, 100) })
    setOpen(null); setState({ t: 'Moved to Deleted. You can bring it back for 30 days. Save to finish.' })
  }
  const app = tab === 'apps' ? c.apps.find((a) => a.id === open) : undefined, badge = tab === 'badges' ? c.badges.find((b) => b.id === open) : undefined
  const list = (kind: 'apps' | 'badges') => (
    <><div className="st-head"><h1>{kind === 'apps' ? 'Apps' : 'My journey'}</h1><button type="button" className="pill dark" onClick={kind === 'apps' ? addApp : addBadge}><Icon name="plus" size={18} />{kind === 'apps' ? 'Add app' : 'Add badge'}</button></div>
      <ul className="st-list">{(c[kind] as (App | Badge)[]).map((x, i, all) => { const name = 'name' in x ? x.name : x.org; return (
        <li key={x.id} data-hidden={x.hidden || undefined}>
          <button type="button" className="st-item" onClick={() => show(kind, x.id)}>{'name' in x ? <AppIcon src={x.icon} name={x.name} color={x.iconColor} /> : <span className="st-chip" style={{ background: x.color }} />}<span><b>{name}</b><small>{'name' in x ? x.type : x.role}{x.hidden && ' · Hidden'}</small></span></button>
          <button type="button" className="st-eye" aria-label={x.hidden ? `Show ${name} on the site` : `Hide ${name} from the site`} onClick={() => edit((d) => { d[kind][i].hidden = !x.hidden })}><Icon name={x.hidden ? 'hide' : 'eye'} size={21} /></button>
          <Tools i={i} n={all.length} name={name} up={(v) => edit((d) => move(d[kind] as App[], i, v))} remove={() => remove(kind === 'apps' ? 'app' : 'badge', x.id)} />
        </li>) })}</ul>{!c[kind].length && <p className="st-empty">Nothing here yet.</p>}</>
  )
  return (
    <div className="studio">
      <aside><b className="st-logo">Studio</b><nav>{tabs.map((t) => <button type="button" key={t.k} aria-current={tab === t.k ? 'page' : undefined} onClick={() => show(t.k)}>{t.t}<em>{t.k === 'apps' ? c.apps.length : t.k === 'badges' ? c.badges.length : t.k === 'trash' ? c.trash.length || '' : ''}</em></button>)}</nav>
        <div className="st-side"><a href="/" target="_blank" rel="noreferrer">Open my site</a><button type="button" onClick={() => { if (!dirty || confirm('You have changes that are not saved. Sign out anyway?')) { setDirty(false); logout() } }}>Sign out</button></div></aside>
      <main>
        {app ? <AppForm key="app" a={app} all={c} edit={edit} back={() => show('apps')} rename={(id) => setOpen(id)} remove={() => remove('app', app.id)} />
          : badge ? <BadgeForm key="badge" b={badge} edit={edit} back={() => show('badges')} remove={() => remove('badge', badge.id)} />
          : tab === 'apps' ? list('apps') : tab === 'badges' ? list('badges') : tab === 'cv' ? <CvForm c={c} edit={edit} /> : tab === 'about' ? <AboutForm c={c} edit={edit} />
          : <><div className="st-head"><h1>Deleted</h1></div><p className="st-note">Items stay here for 30 days, then they go for good.</p><ul className="st-list">{c.trash.map((t, i) => <li key={t.kind + t.item.id + t.at}><span className="st-item"><span><b>{'name' in t.item ? t.item.name : t.item.org}</b><small>{t.kind === 'app' ? 'App' : 'Badge'}, deleted {new Date(t.at).toLocaleDateString('en-GB')}</small></span></span>
            <button type="button" className="pill" onClick={() => edit((d) => { const [x] = d.trash.splice(i, 1); const l = (x.kind === 'app' ? d.apps : d.badges) as App[]; x.item.id = slug(x.item.id, l.map((y) => y.id)); l.push(x.item as App) })}>Bring back</button></li>)}</ul>{!c.trash.length && <p className="st-empty">Nothing has been deleted.</p>}</>}
      </main>
      <div className="st-save" data-on={dirty || state.t ? '' : undefined} role="status"><span data-bad={state.bad || undefined}>{state.t || (dirty ? 'You have changes to save.' : '')}</span>{dirty && <button type="button" className="pill dark" disabled={busy} onClick={doSave}>{busy ? 'Saving…' : 'Save'}</button>}{!dirty && state.t && <button type="button" className="st-x" aria-label="Close message" onClick={() => setState({ t: '' })}><Icon name="close" size={17} /></button>}</div>
    </div>
  )
}

function Pairs({ list, change, value = 120, add = 'Add a line' }: { list: { label: string; value: string }[]; change: (fn: (l: { label: string; value: string }[]) => void) => void; value?: number; add?: string }) {
  return <>{list.map((f, i) => <div className="pair" key={i}><input aria-label="Name" maxLength={40} value={f.label} onChange={(e) => change((l) => { l[i].label = e.target.value })} /><input aria-label={`${f.label || 'Line'} value`} maxLength={value} value={f.value} onChange={(e) => change((l) => { l[i].value = e.target.value })} /><Tools i={i} n={list.length} name={f.label || 'line'} up={(d) => change((l) => move(l, i, d))} remove={() => change((l) => l.splice(i, 1))} /></div>)}
    <button type="button" className="add" onClick={() => change((l) => l.push({ label: '', value: '' }))}><Icon name="plus" size={18} />{add}</button></>
}
const Bar = ({ back, name, hidden, setHidden, extra }: { back: () => void; name: string; hidden: boolean; setHidden: (v: boolean) => void; extra?: React.ReactNode }) => <div className="st-bar"><button type="button" className="pill" onClick={back}><Icon name="back" size={18} />{name}</button><span>{extra}<Switch label="Show on site" on={!hidden} set={(v) => setHidden(!v)} /></span></div>

function AppForm({ a, all, edit, back, rename, remove }: { a: App; all: Content; edit: Edit; back: () => void; rename: (id: string) => void; remove: () => void }) {
  const up = (fn: (x: App, d: Content) => void) => edit((d) => { const x = d.apps.find((y) => y.id === a.id); if (x) fn(x, d) })
  const mobile = a.type === 'Mobile app', shown = a.page
  return <>
    <Bar back={back} name="Apps" hidden={a.hidden} setHidden={(v) => up((x) => { x.hidden = v })} />
    <div className="st-preview" style={{ background: shown, color: textOn(shown, a.text) }}><AppIcon src={a.icon} name={a.name} color={a.iconColor} /><div><b>{a.name || 'App name'}</b><p>{a.line || 'One line about the app'}</p></div></div>
    <Group title="The app"><Text label="Name" value={a.name} max={40} set={(v) => {
        // A new app takes its web address from its name while it is still hidden
        const fresh = a.hidden && a.id === slug(a.name, all.apps.filter((y) => y !== a).map((y) => y.id)), id = fresh ? slug(v, all.apps.filter((y) => y !== a).map((y) => y.id)) : a.id
        up((x, d) => { x.name = v; if (d.profile.stat.app === x.id) d.profile.stat.app = id; x.id = id }); rename(id)
      }} />
      <div className="f"><span>Type</span><div className="choice">{(['Mobile app', 'Web app', 'PWA'] as const).map((t) => <button type="button" key={t} aria-pressed={a.type === t} onClick={() => up((x) => { x.type = t })}>{t}</button>)}</div></div>
      <Text label="One line about it" value={a.line} max={240} set={(v) => up((x) => { x.line = v })} /><Text label="More details" value={a.about} max={2000} area={4} set={(v) => up((x) => { x.about = v })} />
      <label className="f"><span>Web address</span><input value={a.id} maxLength={60} onChange={(e) => { const id = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'); if (id && !all.apps.some((y) => y.id === id && y !== a)) { up((x, d) => { if (d.profile.stat.app === x.id) d.profile.stat.app = id; x.id = id }); rename(id) } }} /><small>preciousifeanyi.com/engineer/{a.id}</small></label></Group>
    <Group title="Icon and colours" note="Pick the page colour from the app’s own icon. The text colour is used for the name, words and buttons. If it is hard to read on the page, the site picks a readable one."><div className="looks"><Pick label="Icon" shape="square" value={a.icon} max={320} set={(v) => up((x) => { x.icon = v })} clear={() => up((x) => { delete x.icon })} /><Color label="Icon colour" value={a.iconColor} set={(v) => up((x) => { x.iconColor = v })} /><Color label="Page colour" value={a.page} set={(v) => up((x) => { x.page = v })} /><Color label="Text colour" value={a.text || textOn(a.page)} set={(v) => up((x) => { x.text = v })} /></div></Group>
    <Group title="Pictures" note={mobile ? 'Upright pictures, like the ones in an app store. Add as many as you like.' : 'Each slide can show the laptop view, the phone view, or both.'}>
      {a.slides.map((s, i) => <div className="slide-row" key={i}>{mobile || s.poster ? <Pick label="Picture" shape="tall" value={s.poster} set={(v) => up((x) => { x.slides[i].poster = v })} /> : <><Pick label="Laptop" shape="wide" value={s.wide} set={(v) => up((x) => { x.slides[i].wide = v })} clear={() => up((x) => { delete x.slides[i].wide })} /><Pick label="Phone" shape="tall" value={s.phone} max={1400} set={(v) => up((x) => { x.slides[i].phone = v })} clear={() => up((x) => { delete x.slides[i].phone })} /></>}<Tools i={i} n={a.slides.length} name={`slide ${i + 1}`} up={(d) => up((x) => move(x.slides, i, d))} remove={() => up((x) => { x.slides.splice(i, 1) })} /></div>)}
      {a.slides.length > 0 && <Text label="Note under the pictures (optional)" value={a.shotsNote} max={160} ph="Pictures show the app as it was while I worked on it." set={(v) => up((x) => { x.shotsNote = v })} />}
      {a.slides.length < 24 && (mobile ? <PickMany label="Add pictures" add={(src) => up((x) => { if (x.slides.length < 24) x.slides.push({ poster: src }) })} /> : <button type="button" className="add" onClick={() => up((x) => { x.slides.push({}) })}><Icon name="plus" size={18} />Add a slide</button>)}</Group>
    <Group title="Links">{a.links.map((l, i) => <div className="pair" key={i}><input aria-label="Button name" placeholder="Open the app" maxLength={30} value={l.label} onChange={(e) => up((x) => { x.links[i].label = e.target.value })} /><input aria-label="Link" placeholder="https://" inputMode="url" value={l.url} onChange={(e) => up((x) => { x.links[i].url = e.target.value })} /><Tools i={i} n={a.links.length} name={l.label || 'link'} up={(d) => up((x) => move(x.links, i, d))} remove={() => up((x) => { x.links.splice(i, 1) })} /></div>)}{a.links.length < 6 && <button type="button" className="add" onClick={() => up((x) => { x.links.push({ label: '', url: 'https://' }) })}><Icon name="plus" size={18} />Add a link</button>}</Group>
    <Group title="What I did"><Text label="One thing on each line" area={7} value={a.did.join('\n')} hint="Up to 12 lines. They show as a list under the pictures." set={(v) => up((x) => { x.did = v.split('\n').slice(0, 12).map((l) => l.slice(0, 300)) })} /></Group>
    <Group title="Facts" note="For example Built, Released, Status and My role. Built with shows as tags, so put a comma between tools."><Pairs list={a.facts} change={(fn) => up((x) => fn(x.facts))} /></Group>
    <button type="button" className="st-delete" onClick={remove}><Icon name="trash" size={19} />Delete this app</button></>
}

function Photos({ list, change, max }: { list: { src: string; caption: string }[]; change: (fn: (l: { src: string; caption: string }[]) => void) => void; max: number }) {
  return <><div className="st-photos">{list.map((p, i) => <div key={p.src + i}><img src={p.src} alt="" loading="lazy" /><input aria-label="Caption" placeholder="Caption" maxLength={90} value={p.caption} onChange={(e) => change((l) => { l[i].caption = e.target.value })} /><Tools i={i} n={list.length} name="photo" up={(d) => change((l) => move(l, i, d))} remove={() => change((l) => l.splice(i, 1))} /></div>)}</div>{list.length < max && <PickMany label="Add photos" add={(src) => change((l) => { if (l.length < max) l.push({ src, caption: '' }) })} />}</>
}
function BadgeForm({ b, edit, back, remove }: { b: Badge; edit: Edit; back: () => void; remove: () => void }) {
  const [preview, setPreview] = useState(false)
  const up = (fn: (x: Badge) => void) => edit((d) => { const x = d.badges.find((y) => y.id === b.id); if (x) fn(x) })
  return <>
    <Bar back={back} name="My journey" hidden={b.hidden} setHidden={(v) => up((x) => { x.hidden = v })} extra={<button type="button" className="pill" onClick={() => setPreview(true)}><Icon name="book" size={19} />Preview</button>} />
    <div className="badge-edit"><div className="st-badge"><BadgeCard b={b} /></div><Group title="The badge"><Text label="Organisation" value={b.org} max={60} set={(v) => up((x) => { x.org = v })} /><Text label="Role" value={b.role} max={60} set={(v) => up((x) => { x.role = v })} /><Text label="Dates" value={b.dates} max={60} set={(v) => up((x) => { x.dates = v })} /><Color label="Colour" value={b.color} set={(v) => up((x) => { x.color = v })} /></Group></div>
    <Group title="First page"><Pick label="Your photo" shape="square" value={b.photo} set={(v) => up((x) => { x.photo = v })} clear={() => up((x) => { delete x.photo })} />{<Pairs list={b.facts} change={(fn) => up((x) => { fn(x.facts); x.facts.length = Math.min(5, x.facts.length) })} />}</Group>
    <Group title="Chapters" note="Write as much as you like. Long stories carry on to the next page by themselves.">
      {b.chapters.map((c, i) => <details className="chapter" key={c.id} open={b.chapters.length < 3 || undefined}><summary><b>{i + 1}. {c.title || 'Untitled'}</b><Tools i={i} n={b.chapters.length} name={c.title || 'chapter'} up={(d) => up((x) => move(x.chapters, i, d))} remove={() => { if (confirm(`Delete “${c.title || 'this chapter'}”?`)) up((x) => { x.chapters.splice(i, 1) }) }} /></summary>
        <Text label="Title" value={c.title} max={60} set={(v) => up((x) => { x.chapters[i].title = v })} /><Text label="Story" area={7} max={12000} value={c.text} set={(v) => up((x) => { x.chapters[i].text = v })} /><Text label="Sticky note" value={c.note} max={140} hint="A short line in your handwriting. Leave it empty for no note." set={(v) => up((x) => { x.chapters[i].note = v })} /><Photos list={c.photos} max={12} change={(fn) => up((x) => fn(x.chapters[i].photos))} /></details>)}
      {b.chapters.length < 30 && <button type="button" className="add" onClick={() => up((x) => { x.chapters.push({ id: uid(), title: '', text: '', note: '', photos: [] }) })}><Icon name="plus" size={18} />Add a chapter</button>}</Group>
    <Group title="What I learnt">{b.learnt.map((l, i) => <div className="learnt" key={i}><Text label="Lesson" value={l.title} max={60} set={(v) => up((x) => { x.learnt[i].title = v })} /><Text label="In a sentence" value={l.text} max={300} set={(v) => up((x) => { x.learnt[i].text = v })} /><Tools i={i} n={b.learnt.length} name={l.title || 'lesson'} up={(d) => up((x) => move(x.learnt, i, d))} remove={() => up((x) => { x.learnt.splice(i, 1) })} /></div>)}
      {b.learnt.length < 8 && <button type="button" className="add" onClick={() => up((x) => { x.learnt.push({ title: '', text: '' }) })}><Icon name="plus" size={18} />Add a lesson</button>}<Text label="If I did it again" value={b.again} max={200} set={(v) => up((x) => { x.again = v })} /></Group>
    <Group title="Photo album" note="Add as many as you like. The book makes new pages for them."><Photos list={b.album} max={200} change={(fn) => up((x) => fn(x.album))} /></Group>
    <button type="button" className="st-delete" onClick={remove}><Icon name="trash" size={19} />Delete this badge</button>
    {preview && <div className="st-book screen leader book-screen"><Book badge={b} onClose={() => setPreview(false)} /></div>}</>
}

function CvForm({ c, edit }: { c: Content; edit: Edit }) {
  const v = c.cv, up = (fn: (x: Content['cv']) => void) => edit((d) => fn(d.cv))
  return <><div className="st-head"><h1>CV</h1><a className="pill" href="/cv" target="_blank" rel="noreferrer">See CV</a></div><p className="st-note">The PDF is made again each time you save. To add a link, write it like this: [Google Play](https://…)</p>
    <Group title="Top of the page"><Text label="Job title" value={v.title} max={80} set={(t) => up((x) => { x.title = t })} /><Text label="Place" value={v.place} max={80} set={(t) => up((x) => { x.place = t })} /><Text label="Email" value={v.email} max={120} set={(t) => up((x) => { x.email = t })} /><Text label="Summary" value={v.summary} max={1500} area={6} set={(t) => up((x) => { x.summary = t })} /></Group>
    <Group title="Work experience">{v.jobs.map((j, i) => <details className="chapter" key={i}><summary><b>{j.company || 'New job'}</b><Tools i={i} n={v.jobs.length} name={j.company || 'job'} up={(d) => up((x) => move(x.jobs, i, d))} remove={() => { if (confirm(`Delete ${j.company || 'this job'}?`)) up((x) => { x.jobs.splice(i, 1) }) }} /></summary>
      <div className="two">{([['company', 'Company', 80], ['role', 'Role', 80], ['place', 'Place', 80], ['kind', 'Kind, such as Full-time', 40], ['dates', 'Dates', 40]] as const).map(([k, l, m]) => <Text key={k} label={l} value={j[k]} max={m} set={(t) => up((x) => { x.jobs[i][k] = t })} />)}</div>
      {j.points.map((p, n) => <div className="point" key={n}><textarea rows={3} maxLength={900} aria-label={`Point ${n + 1}`} value={p} onChange={(e) => up((x) => { x.jobs[i].points[n] = e.target.value })} /><Tools i={n} n={j.points.length} name={`point ${n + 1}`} up={(d) => up((x) => move(x.jobs[i].points, n, d))} remove={() => up((x) => { x.jobs[i].points.splice(n, 1) })} /></div>)}
      {j.points.length < 14 && <button type="button" className="add" onClick={() => up((x) => { x.jobs[i].points.push('') })}><Icon name="plus" size={18} />Add a point</button>}</details>)}
      <button type="button" className="add" onClick={() => up((x) => { x.jobs.unshift({ company: '', place: '', role: '', kind: '', dates: '', points: [''] }) })}><Icon name="plus" size={18} />Add a job</button></Group>
    <Group title="Skills"><Pairs list={v.skills} value={400} add="Add a skill group" change={(fn) => up((x) => fn(x.skills))} /></Group>
    <Group title="Education">{v.education.map((e, i) => <div className="learnt" key={i}><Text label="School" value={e.school} max={120} set={(t) => up((x) => { x.education[i].school = t })} /><Text label="Course" value={e.detail} max={160} set={(t) => up((x) => { x.education[i].detail = t })} /><Text label="Dates" value={e.dates} max={40} set={(t) => up((x) => { x.education[i].dates = t })} /><Tools i={i} n={v.education.length} name={e.school || 'school'} up={(d) => up((x) => move(x.education, i, d))} remove={() => up((x) => { x.education.splice(i, 1) })} /></div>)}<button type="button" className="add" onClick={() => up((x) => { x.education.push({ school: '', detail: '', dates: '' }) })}><Icon name="plus" size={18} />Add education</button></Group>
    <Group title="Personal projects">{v.projects.map((p, i) => <details className="chapter" key={i}><summary><b>{p.name || 'New project'}</b><Tools i={i} n={v.projects.length} name={p.name || 'project'} up={(d) => up((x) => move(x.projects, i, d))} remove={() => up((x) => { x.projects.splice(i, 1) })} /></summary><div className="two">{([['name', 'Name', 80], ['tech', 'Built with', 120], ['linkLabel', 'Link name', 30], ['link', 'Link', 500]] as const).map(([k, l, m]) => <Text key={k} label={l} value={p[k]} max={m} set={(t) => up((x) => { x.projects[i][k] = t })} />)}</div><Text label="About it" value={p.text} max={700} area={4} set={(t) => up((x) => { x.projects[i].text = t })} /></details>)}<button type="button" className="add" onClick={() => up((x) => { x.projects.push({ name: '', tech: '', linkLabel: '', link: '', text: '' }) })}><Icon name="plus" size={18} />Add a project</button></Group></>
}
function AboutForm({ c, edit }: { c: Content; edit: Edit }) {
  const p = c.profile, up = (fn: (x: Content['profile']) => void) => edit((d) => fn(d.profile))
  return <><div className="st-head"><h1>About me</h1></div>
    <Group title="You">{([['name', 'Name on the site', 40], ['fullName', 'Full name on the CV', 80], ['role', 'What you do', 60], ['line', 'Short line on the Engineer page', 120], ['journey', 'Words at the top of My journey', 160], ['github', 'GitHub link', 500], ['linkedin', 'LinkedIn link', 500]] as const).map(([k, l, m]) => <Text key={k} label={l} value={p[k]} max={m} set={(v) => up((x) => { x[k] = v })} />)}</Group>
    <Group title="Yellow card" note="It shows on the Engineer page while its app is showing."><Text label="Number" value={p.stat.value} max={12} set={(v) => up((x) => { x.stat.value = v })} /><Text label="What it means" value={p.stat.label} max={60} set={(v) => up((x) => { x.stat.label = v })} /><label className="f"><span>App</span><select value={p.stat.app} onChange={(e) => up((x) => { x.stat.app = e.target.value })}><option value="">No card</option>{c.apps.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label></Group></>
}
