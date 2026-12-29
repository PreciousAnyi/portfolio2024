import Link from 'next/link'
export default function NotFound() { return <main className="lost"><h1>This page is not here.</h1><p>It may have moved, or the link has a typo.</p><Link className="pill dark" href="/engineer">Go to the home screen</Link></main> }
