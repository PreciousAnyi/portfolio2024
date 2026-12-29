import { renderToBuffer } from '@react-pdf/renderer'
import { CvPdf } from '@/lib/cv-pdf'
import { getContent } from '@/lib/store'

// Made once, then made again only when Studio saves
export const dynamic = 'force-static'
export async function GET() {
  const { cv, profile } = await getContent()
  const pdf = await renderToBuffer(<CvPdf c={cv} p={profile} />)
  return new Response(new Uint8Array(pdf), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="Precious-Ifeanyi-Anuforo-CV.pdf"' } })
}
