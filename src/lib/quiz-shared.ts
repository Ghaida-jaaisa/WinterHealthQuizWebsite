export const QUIZ_LIMIT = 15
export const topics = { health: 'صحة الشتاء', road: 'السلامة المرورية' } as const
export type Topic = keyof typeof topics
export type PublicQuestion = { prompt: string; topic: Topic; options: string[] }
export type QuestionInput = PublicQuestion & { correct: string }
export const arabicNumber = (value: number) => new Intl.NumberFormat('ar-EG').format(value)
export const letters = ['أ', 'ب', 'ج', 'د']
