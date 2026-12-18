import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import Dashboard from './dashboard'

export const metadata = { title: 'لوحة التحكم | شتاء آمن', robots: { index: false } }

export default async function DashboardPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (user?.collection !== 'admins') redirect('/studio')
  const questions = await payload.find({ collection: 'quiz-questions', user, overrideAccess: false, depth: 0, pagination: false, sort: '-createdAt',
    select: { prompt: true, topic: true, options: true, correct: true } })
  return <Dashboard questions={questions.docs.map(({ id, prompt, topic, options, correct }) => ({
    id, prompt, topic, options: options.map(({ label }) => label), correct,
  }))} />
}

/*
    payload.find({ collection: 'quiz-questions', user, overrideAccess: false, depth: 0, pagination: false, sort: '-createdAt',
      select: { prompt: true, topic: true, options: true, correct: true } }),
    payload.count({ collection: 'quiz-results', user, overrideAccess: false }),
  ])
  return <Dashboard questions={questions.docs.map(({ id, prompt, topic, options, correct }) => ({
    id, prompt, topic, options: options.map(({ label }) => label), correct,
  }))} submissions={submissions.totalDocs} />
}
