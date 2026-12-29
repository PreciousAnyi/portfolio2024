import type { Metadata } from 'next'
import { CvPage } from '@/components/CvPage'
import { Icon } from '@/components/Icons'
import { Screen } from '@/components/Screen'
import { getContent } from '@/lib/store'

export const metadata: Metadata = { title: 'CV', description: 'The CV of Precious Ifeanyi Anuforo, frontend engineer: work experience, skills, education and projects. Read it here or download the PDF.' }
export default async function Cv() {
  const { profile, cv } = await getContent()
  return (
    <Screen side="engineer" links={profile}>
      <main className="cv">
        <div className="window"><div className="window-bar"><i /><i /><i /><span>CV</span><a className="pill dark" href="/cv.pdf" download="Precious-Ifeanyi-Anuforo-CV.pdf"><Icon name="download" size={18} />Download PDF</a></div><CvPage c={cv} p={profile} /></div>
      </main>
    </Screen>
  )
}
