'use client'
import { useActionState } from 'react'
import { login } from '@/app/studio/actions'

export function Login({ ready }: { ready: boolean }) {
  const [error, act, busy] = useActionState(login, '')
  return (
    <main className="st-login"><img src="/face.webp" alt="" width={104} height={104} /><h1>Studio</h1>
      {ready ? <form action={act}><input type="text" name="username" value="precious" autoComplete="username" readOnly hidden />
        <input type="password" name="password" placeholder="Password" aria-label="Password" autoComplete="current-password" required autoFocus aria-describedby="login-error" />
        <button className="pill dark" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button><p id="login-error" role="alert">{error}</p></form>
        : <p>No password has been set yet. On your Mac, open the project folder in Terminal and run <code>npm run studio:password</code>.</p>}
    </main>
  )
}
