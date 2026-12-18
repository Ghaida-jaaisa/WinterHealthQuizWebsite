'use server'

import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { QuizQuestion } from '@/payload-types'
import type { QuestionInput } from '@/lib/quiz-shared'

export async function saveQuestion(id: QuizQuestion['id'] | null, input: QuestionInput) {
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    if (user?.collection !== 'admins') return { error: 'سجّلي الدخول أولاً.' }
    if (!input || typeof input.prompt !== 'string' || !input.prompt.trim() || input.prompt.trim().length > 300 ||
      (input.topic !== 'health' && input.topic !== 'road') ||
      !['0', '1', '2', '3'].includes(input.correct) || !Array.isArray(input.options) || input.options.length !== 4 ||
      input.options.some((option) => typeof option !== 'string' || !option.trim() || option.trim().length > 180) ||
      new Set(input.options.map((option) => option.trim())).size !== 4) {
      return { error: 'اكتبي السؤال وأربعة خيارات مختلفة وحددي إجابة صحيحة واحدة.' }
    }
    const data = {
      prompt: input.prompt.trim(), topic: input.topic, correct: input.correct as QuizQuestion['correct'],
      options: input.options.map((label) => ({ label: label.trim() })),
    }
    if (id !== null) {
      if (typeof id !== 'string' && typeof id !== 'number') return { error: 'السؤال غير صالح.' }
      await payload.update({ collection: 'quiz-questions', id, data, user, overrideAccess: false })
    } else {
      await payload.create({ collection: 'quiz-questions', data, user, overrideAccess: false })
    }
    return { ok: true }
  } catch {
    return { error: 'لم يُحفظ السؤال. تحققي من البيانات وحاولي مرة أخرى.' }
  }
}

export async function removeQuestion(id: QuizQuestion['id']) {
  try {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: await headers() })
    if (user?.collection !== 'admins') return { error: 'سجّلي الدخول أولاً.' }
    if (typeof id !== 'string' && typeof id !== 'number') return { error: 'السؤال غير صالح.' }
    await payload.delete({ collection: 'quiz-questions', id, user, overrideAccess: false })
    return { ok: true }
  } catch {
    return { error: 'لم يُحذف السؤال. حاولي مرة أخرى.' }
  }
}
