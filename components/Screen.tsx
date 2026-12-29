import Link from 'next/link'
import { ViewTransition, type ReactNode } from 'react'
import { Clock } from './Clock'
import { Dock } from './Dock'
import { Icon } from './Icons'

export type Side = 'engineer' | 'leader'
const kinds = { unlock: 'unlock', open: 'zoom', back: 'zoom', cross: 'cross', default: 'fade' }

/** The desk every page sits on: menu bar, wallpaper and dock. */
export function Screen({ side, children, dock = true, links, className = '', style }: {
  side: Side; children: ReactNode; dock?: boolean; links?: { github: string; linkedin: string }; className?: string; style?: React.CSSProperties
}) {
  return (
    <ViewTransition enter={kinds} exit={kinds} default="none">
      <div className={`screen ${side} ${className}`} style={style}>
        <header className="bar">
          <Link className="bar-pi" href="/" aria-label="Home"><Icon name="home" size={21} weight={2.3} /></Link>
          <Link className="bar-side" href={`/${side}`} transitionTypes={['open']}>Precious the {side === 'engineer' ? 'Engineer' : 'Leader'}</Link>
          <nav aria-label="Main">
            {side === 'engineer' ? <Link href="/leader" transitionTypes={['cross']}>Leader</Link> : <Link href="/engineer" transitionTypes={['cross']}>Engineer</Link>}
            <Link href="/cv" transitionTypes={['open']}>CV</Link>
            <Link href={`/messages?from=${side}`} transitionTypes={['open']}>Contact</Link>
          </nav>
          <span className="bar-place">Lagos</span><span className="bar-date"><Clock show="short" /></span><span className="bar-time"><Clock /></span>
        </header>
        {children}
        {dock && links && <Dock side={side} links={{ github: links.github, linkedin: links.linkedin }} />}
      </div>
    </ViewTransition>
  )
}
