import { createClient } from '@supabase/supabase-js'
import type { Topic } from './quiz-shared'

// Server-only: the secret key bypasses RLS. Never import this from a Client Component.
export const db = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

export type QuestionRow = {
  id: string
  prompt: string
  topic: Topic
  options: string[]
  correct: number
  updated_at: string
}
