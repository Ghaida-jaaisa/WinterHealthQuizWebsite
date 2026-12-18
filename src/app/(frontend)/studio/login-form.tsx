'use client'

import { useActionState } from 'react'
import { field, Icon, primary } from '../quiz-ui'
import { login } from './auth-actions'

export default function LoginForm() {
  const [error, action, pending] = useActionState(login, null)
  return <form action={action} className="mt-6 grid gap-4 text-start">
    <label className="grid gap-2 font-bold">اسم المستخدم
      <input className={field} name="username" autoComplete="username" required dir="ltr" />
    </label>
    <label className="grid gap-2 font-bold">كلمة المرور
      <input className={field} name="password" type="password" autoComplete="current-password" required dir="ltr" />
    </label>
    {error && <p className="rounded-xl bg-petal p-3 font-bold text-accent" role="alert">{error}</p>}
    <button type="submit" disabled={pending} className={`${primary} w-full`}>{pending ? 'جارٍ الدخول…' : 'تسجيل الدخول'} <Icon name="left" size={18} /></button>
  </form>
}
