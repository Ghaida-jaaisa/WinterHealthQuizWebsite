import { redirect } from 'next/navigation'
import { isAdmin } from '@/lib/admin-auth'
import { db, type QuestionRow } from '@/lib/db'
import Dashboard from './dashboard'

export const metadata = { title: 'إدارة الأسئلة | شتاء آمن', robots: { index: false } }

export default async function DashboardPage() {
  if (!(await isAdmin())) redirect('/studio')

  const { data, error } = await db().from('quiz_questions')
    .select('id, prompt, topic, options, correct').order('created_at', { ascending: false })
  if (error) throw error

  return (
    <Dashboard
      questions={(data as Omit<QuestionRow, 'updated_at'>[]).map(({ id, prompt, topic, options, correct }) => ({
        id,
        prompt,
        topic,
        options,
        correct: String(correct),
      }))}
    />
  )
}
