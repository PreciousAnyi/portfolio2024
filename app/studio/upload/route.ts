import { signedIn } from '@/lib/auth'
import { kindOf, savePicture } from '@/lib/store'

const no = (error: string, status: number) => Response.json({ error }, { status })
export async function POST(req: Request) {
  const from = req.headers.get('origin')
  if (!from || new URL(from).host !== req.headers.get('host')) return no('Not allowed', 403)
  if (!(await signedIn())) return no('You have been signed out. Please sign in again.', 401)
  if (Number(req.headers.get('content-length') || 0) > 4.2e6) return no('That picture is too big.', 413)
  const bytes = Buffer.from(await req.arrayBuffer())
  if (bytes.length > 4.2e6) return no('That picture is too big.', 413)
  const kind = kindOf(bytes)
  if (!kind) return no('Please choose a photo or a PNG, JPG or WebP picture.', 415)
  try { return Response.json({ src: await savePicture(bytes, kind) }) } catch (e) { console.error('Upload failed:', (e as Error).message); return no('The picture could not be saved. Check that storage is connected.', 500) }
}
