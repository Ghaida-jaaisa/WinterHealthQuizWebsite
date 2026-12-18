'use server'

import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { db, type QuestionRow } from '@/lib/db'
import { QUIZ_LIMIT, type PublicQuestion } from '@/lib/quiz-shared'

async function getBank() {
  const { data, error } = await db().from('quiz_questions')
    .select('id, prompt, topic, options, correct, updated_at')
    .order('created_at').order('id').limit(QUIZ_LIMIT)
  if (error) throw error
  return data as QuestionRow[]
}

// The ticket proves the attempt was started against this exact question set.
function sign(parts: unknown[]) {
  const secret = process.env.SUPABASE_SECRET_KEY
  if (!secret) throw new Error('SUPABASE_SECRET_KEY is not set')
  return createHmac('sha256', secret).update(JSON.stringify(['quiz-ticket', ...parts])).digest('hex')
}

export async function startQuiz() {
  try {
    const docs = await getBank()
    if (!docs.length) return { error: 'لم يُضف أي سؤال بعد. عودي قريبًا لتجرّبي الاختبار!' }
    const nonce = randomUUID()
    const expires = Date.now() + 2 * 60 * 60 * 1000
    const proof = sign([nonce, expires, docs.map(({ id, updated_at }) => [id, updated_at])])
    const questions: PublicQuestion[] = docs.map(({ prompt, topic, options }) => ({ prompt, topic, options }))
    return { questions, ticket: { nonce, expires, proof } }
  } catch {
    return { error: 'تعذّر فتح الاختبار الآن. حاولي مرة أخرى.' }
  }
}

export async function submitQuiz(ticket: { nonce: string; expires: number; proof: string }, answers: number[]) {
  if (!ticket || typeof ticket.nonce !== 'string' || !/^[\da-f-]{36}$/.test(ticket.nonce) ||
    !Number.isSafeInteger(ticket.expires) || ticket.expires < Date.now() ||
    typeof ticket.proof !== 'string' || !/^[\da-f]{64}$/.test(ticket.proof)) {
    return { error: 'انتهت صلاحية المحاولة. ابدئي الاختبار من جديد.' }
  }
  if (!Array.isArray(answers) || answers.length > QUIZ_LIMIT ||
    !answers.every((answer) => Number.isInteger(answer) && answer >= 0 && answer < 4)) {
    return { error: 'أجيبي عن جميع الأسئلة قبل الإرسال.' }
  }
  try {
    const docs = await getBank()
    const proof = sign([ticket.nonce, ticket.expires, docs.map(({ id, updated_at }) => [id, updated_at])])
    if (!timingSafeEqual(Buffer.from(proof, 'hex'), Buffer.from(ticket.proof, 'hex'))) {
      return { error: 'تغيّرت الأسئلة أثناء المحاولة. أعيدي الاختبار لتحصلي على النسخة الجديدة.' }
    }
    if (answers.length !== docs.length || !docs.length) return { error: 'أجيبي عن جميع الأسئلة قبل الإرسال.' }
    const score = docs.reduce((sum, question, index) => sum + Number(answers[index] === question.correct), 0)
    const { error } = await db().from('quiz_results').insert({ attempt_key: ticket.nonce, score, total: docs.length })
    if (error) throw error
    return { score, total: docs.length }
  } catch {
    return { error: 'تعذّر تسجيل هذه النتيجة. إذا سبق إرسالها، ابدئي محاولة جديدة.' }
  }
}
