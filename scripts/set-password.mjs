// Sets the Studio password. Only a scrambled copy is saved; nobody can read the password back from it.
import { randomBytes, scryptSync } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import readline from 'node:readline'

const ask = (q) => new Promise((done) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
  process.stdout.write(q + '\n')
  rl._writeToOutput = () => {}
  rl.question('', (a) => { rl.close(); process.stdout.write('\n'); done(a) })
})
const a = await ask('Choose a Studio password (10 characters or more). Nothing shows as you type. Then press Enter:')
if (a.length < 10) { console.log('Too short. Please use at least 10 characters.'); process.exit(1) }
if (a !== await ask('Type it again, then press Enter:')) { console.log('The two did not match. Nothing was changed.'); process.exit(1) }

const salt = randomBytes(16)
const set = { STUDIO_PASSWORD_HASH: `${salt.toString('hex')}:${scryptSync(a, salt, 64).toString('hex')}`, STUDIO_SECRET: randomBytes(32).toString('hex') }
let env = ''
try { env = readFileSync('.env.local', 'utf8') } catch {}
for (const [k, v] of Object.entries(set)) env = env.split('\n').filter((l) => l && !l.startsWith(k + '=')).concat(`${k}=${v}`).join('\n')
writeFileSync('.env.local', env + '\n', { mode: 0o600 })
console.log('Done. Your password is set on this Mac. The two lines for Vercel are in the file .env.local (STUDIO_PASSWORD_HASH and STUDIO_SECRET).')
