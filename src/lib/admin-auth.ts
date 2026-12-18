import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

// Single studio admin: ADMIN_USERNAME and ADMIN_PASSWORD_HASH ("scrypt:<salt hex>:<hash hex>") come from env.
const COOKIE = 'studio_session'
const MAX_AGE = 60 * 60 * 12

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

// Keyed by the password hash, so changing the password signs every session out.
const sign = (exp: string, key: string) => createHmac('sha256', key).update(`studio-session:${exp}`).digest('hex')

export function checkCredentials(username: string, password: string) {
  const { ADMIN_USERNAME, ADMIN_PASSWORD_HASH } = process.env
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD_HASH) return false
  const [scheme, salt, hash] = ADMIN_PASSWORD_HASH.split(':')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const passwordOk = same(scryptSync(password, Buffer.from(salt, 'hex'), 64).toString('hex'), hash)
  return same(username, ADMIN_USERNAME) && passwordOk
}

// shortcut: in-memory per server instance, so limits reset on restart and aren't shared across instances; move to a shared store if that matters.
const WINDOW = 15 * 60 * 1000
const LIMITS = { ip: 5, all: 50 } // per client IP, and overall to blunt IP rotation
const failures = new Map<string, { count: number; until: number }>()

const keys = (ip: string) => [[`ip:${ip}`, LIMITS.ip], ['all', LIMITS.all]] as const

export function loginBlocked(ip: string) {
  const now = Date.now()
  return keys(ip).some(([key, limit]) => {
    const f = failures.get(key)
    return f !== undefined && f.until > now && f.count >= limit
  })
}

export function recordFailure(ip: string) {
  const now = Date.now()
  for (const [key, f] of failures) if (f.until <= now) failures.delete(key)
  for (const [key] of keys(ip)) {
    const f = failures.get(key)
    failures.set(key, f ? { ...f, count: f.count + 1 } : { count: 1, until: now + WINDOW })
  }
}

export function clearFailures(ip: string) {
  failures.delete(`ip:${ip}`)
}

export async function startSession() {
  const exp = String(Date.now() + MAX_AGE * 1000)
  ;(await cookies()).set(COOKIE, `${exp}.${sign(exp, process.env.ADMIN_PASSWORD_HASH!)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  })
}

export async function isAdmin() {
  // Read the cookie before anything else so Next never prerenders admin pages as signed out.
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  const key = process.env.ADMIN_PASSWORD_HASH
  if (!key) return false
  return Boolean(exp && mac) && Number(exp) > Date.now() && same(mac, sign(exp, key))
}

export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}
