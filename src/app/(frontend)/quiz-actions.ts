'use server'

import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'
import { QUIZ_LIMIT, type PublicQuestion } from '@/lib/quiz-shared'

async function getBank() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'quiz-questions', overrideAccess: false, context: { quizGrading: true },
    depth: 0, limit: QUIZ_LIMIT, sort: ['createdAt', 'id'],
  })
  return { payload, docs }
}

function sign(secret: string, parts: unknown[]) {
  return createHmac('sha256', secret).update(JSON.stringify(parts)).digest('hex')
}

export async function startQuiz() {
  try {
    const { payload, docs } = await getBank()
    if (!docs.length) return { error: 'لم يُضف أي سؤال بعد. عودي قريبًا لتجرّبي الاختبار!' }
    const nonce = randomUUID()
    const expires = Date.now() + 2 * 60 * 60 * 1000
    const proof = sign(payload.secret, [nonce, expires, docs.map(({ id, updatedAt }) => [id, updatedAt])])
    const questions: PublicQuestion[] = docs.map(({ prompt, topic, options }) => ({
      prompt, topic, options: options.map(({ label }) => label),
    }))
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
    const { payload, docs } = await getBank()
    const proof = sign(payload.secret, [ticket.nonce, ticket.expires, docs.map(({ id, updatedAt }) => [id, updatedAt])])
    if (!timingSafeEqual(Buffer.from(proof, 'hex'), Buffer.from(ticket.proof, 'hex'))) {
      return { error: 'تغيّرت الأسئلة أثناء المحاولة. أعيدي الاختبار لتحصلي على النسخة الجديدة.' }
    }
    if (answers.length !== docs.length || !docs.length) return { error: 'أجيبي عن جميع الأسئلة قبل الإرسال.' }
    const score = docs.reduce((sum, question, index) => sum + Number(answers[index] === Number(question.correct)), 0)
    await payload.create({
      collection: 'quiz-results', overrideAccess: false, context: { quizGrading: true },
      data: { attemptKey: ticket.nonce, score, total: docs.length },
    })
    return { score, total: docs.length }
  } catch {
    return { error: 'تعذّر تسجيل هذه النتيجة. إذا سبق إرسالها، ابدئي محاولة جديدة.' }
  }
}
