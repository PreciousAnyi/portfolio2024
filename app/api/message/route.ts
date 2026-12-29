import { z } from 'zod'
import { allow, visitor } from '@/lib/limit'

const line = (max: number) => z.string().trim().min(1).max(max).transform((s) => s.replace(/[\r\n\t\0]+/g, ' '))
const form = z.object({ name: line(80), email: z.email().max(160), about: line(60), message: z.string().trim().min(2).max(4000), website: z.string().max(200).optional(), took: z.number() })
const say = (ok: boolean, error = '', status = 200) => Response.json({ ok, error }, { status })
const clean = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

async function send(mail: object) {
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.MESSAGE_FROM, ...mail }), signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw new Error(`Resend answered ${r.status}`)
}

export async function POST(req: Request) {
  const from = req.headers.get('origin')
  if (from && new URL(from).host !== req.headers.get('host')) return say(false, 'Please send this from the site.', 403)
  if (Number(req.headers.get('content-length') || 0) > 20000) return say(false, 'That message is too long.', 413)
  const got = form.safeParse(await req.json().catch(() => null))
  if (!got.success) return say(false, 'Please check your name, email and message.', 400)
  const m = got.data
  // Bots fill the hidden box or finish in a blink
  if (m.website || m.took < 2500) return say(false, 'That did not go through. Please try again.', 400)
  if (!process.env.RESEND_API_KEY || !process.env.MESSAGE_TO || !process.env.MESSAGE_FROM) return say(false, 'off', 503)
  if (!allow(`msg:${await visitor()}`, 4, 60)) return say(false, 'You have sent a few already. Please try again in an hour.', 429)
  try {
    await send({ to: process.env.MESSAGE_TO, reply_to: m.email, subject: `${m.about}: ${m.name}`, text: `${m.message}\n\n${m.name}\n${m.email}\nAbout: ${m.about}\n\nReply to this email to answer ${m.name}.` })
  } catch (e) { console.error('Message not sent:', (e as Error).message); return say(false, 'It did not go through. Please try again.', 502) }
  // The thank-you note never repeats what was typed, so it cannot be used to send spam to others
  if (allow(`thanks:${m.email.toLowerCase()}`, 1, 1440)) await send({ to: m.email, subject: 'Thank you for your message', html: `<div style="font:17px/1.55 -apple-system,Arial,sans-serif;color:#15233f;max-width:480px"><p>Hello,</p><p>Thank you for writing to me through my portfolio. Your message has reached me and I will reply to this address.</p><p>Precious</p><p style="font-size:14px;color:#5b6880">If you did not write to me, you can ignore this email. <a href="https://preciousifeanyi.com">${clean('preciousifeanyi.com')}</a></p></div>` }).catch(() => {})
  return say(true)
}
