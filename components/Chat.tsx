'use client'
import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'

type Step = 'about' | 'message' | 'name' | 'email' | 'check' | 'sent'
const ask: Record<Step, (d: D) => string> = {
  about: () => 'What would you like to talk about?', message: (d) => (d.about === 'A job' ? 'Good to hear. Tell me about the role.' : d.about === 'An app to build' ? 'Nice. What are you building?' : d.about === 'Speaking or a program' ? 'I would love to hear more. What is the event or program?' : 'I am listening. Go ahead.'),
  name: () => 'Got it. What is your name?', email: (d) => `Good to meet you, ${d.name.split(' ')[0]}. Which email should I reply to?`,
  check: () => 'All set. Shall I send it?', sent: () => 'Thank you. Your message has reached me and I will reply by email.',
}
type D = { about: string; message: string; name: string; email: string }
const steps: Step[] = ['about', 'message', 'name', 'email', 'check', 'sent']

export function Chat({ from, name, email }: { from: string; name: string; email: string }) {
  const [d, setD] = useState<D>({ about: '', message: '', name: '', email: '' })
  const [step, setStep] = useState<Step>('about'), [typing, setTyping] = useState(false)
  const [text, setText] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false), [trap, setTrap] = useState('')
  const start = useRef(0), end = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null)
  const at = steps.indexOf(step)
  useEffect(() => { start.current = Date.now() }, [])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [step, typing, error])
  const next = (key: keyof D, value: string) => {
    setError(''); setD((o) => ({ ...o, [key]: value })); setText(''); setTyping(true); setStep(steps[at + 1])
    setTimeout(() => { setTyping(false); requestAnimationFrame(() => box.current?.focus({ preventScroll: true })) }, 650)
  }
  const submit = () => {
    const v = text.trim()
    if (!v || typing) return
    if (step === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError('That email looks incomplete. Please check it.'); return }
    if (step === 'message' || step === 'name' || step === 'email') next(step, v)
  }
  const send = async () => {
    setBusy(true); setError('')
    const r = await fetch('/api/message', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, website: trap, took: Date.now() - start.current }) }).then((x) => x.json()).catch(() => ({ ok: false, error: 'You seem to be offline. Please try again.' }))
    setBusy(false)
    if (r.ok) setStep('sent'); else setError(r.error || 'It did not go through. Please try again.')
  }
  const back = (s: Step) => { if (busy || step === 'sent') return; setError(''); setText(s === 'about' ? '' : d[s as keyof D]); setStep(s) }
  const mail = `mailto:${email}?subject=${encodeURIComponent(d.about)}&body=${encodeURIComponent(d.message + '\n\n' + d.name)}`
  const topics = from === 'leader' ? ['Speaking or a program', 'A job', 'An app to build', 'Just saying hello'] : ['A job', 'An app to build', 'Speaking or a program', 'Just saying hello']
  return (
    <section className="chat" aria-label="Messages">
      <header><img src="/face.webp" alt="" width={56} height={56} /><h1>{name}</h1><p>Goes straight to my email</p></header>
      <div className="chat-log" aria-live="polite">
        <p className="them">Hi, I’m {name.split(' ')[0]}. Thank you for stopping by.</p>
        {steps.slice(0, at + 1).map((s, i) => <div key={s} className="turn">
          {!(typing && i === at) && <p className="them">{ask[s](d)}</p>}
          {i < Math.min(at, 4) && <button type="button" className="you" onClick={() => back(s)} aria-label={`Change: ${d[s as keyof D]}`} disabled={step === 'sent'}>{d[s as keyof D]}</button>}
          {s === 'check' && step === 'sent' && <small className="state">Delivered</small>}
        </div>)}
        {typing && <p className="them dots3" aria-label="Typing"><i /><i /><i /></p>}
        {error && (error === 'off' ? <p className="warn">Messages here are not switched on yet. <a href={mail}>Send it from your email app</a>, your words are already filled in.</p> : <p className="warn">{error}</p>)}
        {step === 'check' && !typing && <small className="hint">Tap any blue bubble to change it.</small>}
        <div ref={end} />
      </div>
      <footer>
        {step === 'about' ? <div className="chips">{topics.map((t) => <button type="button" key={t} onClick={() => next('about', t)}>{t}</button>)}</div>
          : step === 'check' ? <button type="button" className="pill send" disabled={busy || typing} onClick={send}>{busy ? 'Sending…' : 'Send message'}</button>
          : step === 'sent' ? null
          : <form onSubmit={(e) => { e.preventDefault(); submit() }}>
              <textarea ref={box} rows={1} value={text} maxLength={step === 'message' ? 4000 : 120} aria-label={ask[step](d)} placeholder={{ message: 'Your message', name: 'Your name', email: 'name@example.com' }[step]} autoComplete={step === 'message' ? 'off' : step} inputMode={step === 'email' ? 'email' : 'text'} autoCapitalize={step === 'email' ? 'off' : undefined}
                onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit() } }} />
              <button type="submit" aria-label="Next" disabled={!text.trim() || typing}><Icon name="send" size={21} weight={2.6} /></button>
            </form>}
        <label className="trap" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
      </footer>
    </section>
  )
}
