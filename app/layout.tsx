import type { Metadata, Viewport } from 'next'
import { Caveat, Inter, Source_Serif_4 } from 'next/font/google'
import { SITE } from '@/lib/site'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--inter', display: 'swap', preload: false })
const pen = Caveat({ subsets: ['latin'], variable: '--caveat', display: 'swap', weight: '600', preload: false })
const serif = Source_Serif_4({ subsets: ['latin'], variable: '--serif', display: 'swap', preload: false })

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  alternates: { canonical: './' },
  title: { default: 'Precious Ifeanyi, software engineer and leader', template: '%s | Precious Ifeanyi' },
  description: 'Precious Ifeanyi Anuforo is a software engineer in Nigeria building web and mobile apps with React, Next.js and React Native. See the apps, the CV and the journey.',
  openGraph: { type: 'website', url: './', siteName: 'Precious Ifeanyi', images: [{ url: '/og.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
  appleWebApp: { capable: true, title: 'Precious', statusBarStyle: 'default' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#c9def5' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${inter.variable} ${pen.variable} ${serif.variable}`}><body>{children}</body></html>
}
