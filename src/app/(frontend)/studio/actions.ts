'use server'

import { db } from '@/lib/db'
import type { QuestionInput } from '@/lib/quiz-shared'
import { isAdmin } from '@/lib/admin-auth'

const isId = (id: unknown): id is string => typeof id === 'string' && /^[\da-f-]{36}$/i.test(id)

export async function saveQuestion(id: string | null, input: QuestionInput) {
  try {
    if (!(await isAdmin())) return { error: 'سجّلي الدخول أولاً.' }
    if (!input || typeof input.prompt !== 'string' || !input.prompt.trim() || input.prompt.trim().length > 300 ||
      (input.topic !== 'health' && input.topic !== 'road') ||
      !['0', '1', '2', '3'].includes(input.correct) || !Array.isArray(input.options) || input.options.length !== 4 ||
      input.options.some((option) => typeof option !== 'string' || !option.trim() || option.trim().length > 180) ||
      new Set(input.options.map((option) => option.trim())).size !== 4) {
      return { error: 'اكتبي السؤال وأربعة خيارات مختلفة وحددي إجابة صحيحة واحدة.' }
    }
    const data = {
      prompt: input.prompt.trim(), topic: input.topic, correct: Number(input.correct),
      options: input.options.map((label) => label.trim()),
    }
    if (id !== null) {
      if (!isId(id)) return { error: 'السؤال غير صالح.' }
      const { data: rows, error } = await db().from('quiz_questions')
        .update({ ...data, updated_at: new Date().toISOString() }).eq('id', id).select('id')
      if (error) throw error
      if (!rows.length) return { error: 'السؤال غير موجود.' }
    } else {
      const { error } = await db().from('quiz_questions').insert(data)
      if (error) throw error
    }
    return { ok: true }
  } catch {
    return { error: 'لم يُحفظ السؤال. تحققي من البيانات وحاولي مرة أخرى.' }
  }
}

export async function removeQuestion(id: string) {
  try {
    if (!(await isAdmin())) return { error: 'سجّلي الدخول أولاً.' }
    if (!isId(id)) return { error: 'السؤال غير صالح.' }
    const { error } = await db().from('quiz_questions').delete().eq('id', id)
    if (error) throw error
    return { ok: true }
  } catch {
    return { error: 'لم يُحذف السؤال. حاولي مرة أخرى.' }
  }
}
