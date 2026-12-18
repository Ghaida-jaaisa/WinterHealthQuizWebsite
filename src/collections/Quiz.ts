import { APIError, type Access, type CollectionConfig } from 'payload'

const admin: Access = ({ req }) => req.user?.collection === 'admins'
const grading: Access = ({ req }) => req.context?.quizGrading === true

export const QuizQuestions: CollectionConfig = {
  slug: 'quiz-questions',
  labels: { singular: 'سؤال', plural: 'بنك الأسئلة' },
  admin: { useAsTitle: 'prompt', defaultColumns: ['prompt', 'topic', 'updatedAt'] },
  access: {
    read: (args) => Boolean(admin(args) || grading(args)),
    create: admin,
    update: admin,
    delete: admin,
  },
  hooks: {
    beforeChange: [({ data, originalDoc }) => {
      const merged = { ...originalDoc, ...data }
      const options = merged.options as { label?: string }[] | undefined
      if (!merged.prompt?.trim() || !options || options.some((option) => !option.label?.trim()) ||
        new Set(options.map((option) => option.label?.trim())).size !== 4) {
        throw new APIError('أضيفي نص السؤال وأربعة خيارات مختلفة.', 400)
      }
      return data
    }],
  },
  fields: [
    { name: 'prompt', label: 'نص السؤال', type: 'text', required: true, maxLength: 300 },
    { name: 'topic', label: 'الموضوع', type: 'select', required: true, options: [
      { label: 'صحة الشتاء', value: 'health' }, { label: 'السلامة المرورية', value: 'road' },
    ] },
    { name: 'options', label: 'خيارات الإجابة', type: 'array', required: true, minRows: 4, maxRows: 4,
      fields: [{ name: 'label', label: 'الإجابة', type: 'text', required: true, maxLength: 180 }] },
    { name: 'correct', label: 'الإجابة الصحيحة', type: 'radio', required: true,
      options: [{ label: 'أ', value: '0' }, { label: 'ب', value: '1' }, { label: 'ج', value: '2' }, { label: 'د', value: '3' }] },
  ],
}

export const QuizResults: CollectionConfig = {
  slug: 'quiz-results',
  labels: { singular: 'نتيجة', plural: 'نتائج الاختبار' },
  admin: { useAsTitle: 'attemptKey', defaultColumns: ['score', 'total', 'createdAt'] },
  access: { read: admin, create: grading, update: () => false, delete: () => false },
  fields: [
    { name: 'attemptKey', type: 'text', required: true, unique: true },
    { name: 'score', type: 'number', required: true, min: 0, max: 15 },
    { name: 'total', type: 'number', required: true, min: 1, max: 15 },
  ],
}
