'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { checkCredentials, clearFailures, endSession, loginBlocked, recordFailure, startSession } from '@/lib/admin-auth'

export async function login(_: string | null, form: FormData) {
  const h = await headers()
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  if (loginBlocked(ip)) return 'محاولات كثيرة. حاولي مرة أخرى بعد ١٥ دقيقة.'
  const username = form.get('username')
  const password = form.get('password')
  if (typeof username !== 'string' || typeof password !== 'string' || !checkCredentials(username, password)) {
    recordFailure(ip)
    return 'اسم المستخدم أو كلمة المرور غير صحيحة.'
  }
  clearFailures(ip)
  await startSession()
  redirect('/studio/dashboard')
}

export async function logout() {
  await endSession()
  redirect('/studio')
}
