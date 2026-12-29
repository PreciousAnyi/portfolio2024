import { readPicture } from '@/lib/store'

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const file = await readPicture((await params).name)
  if (!file) return new Response('Not found', { status: 404 })
  return new Response(file.body, { headers: { 'Content-Type': file.type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable' } })
}
