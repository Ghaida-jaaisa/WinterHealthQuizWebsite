'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { QuizQuestion } from '@/payload-types'
import { arabicNumber as n, letters, QUIZ_LIMIT, topics, type QuestionInput, type Topic } from '@/lib/quiz-shared'
import { card, field, Footer, Header, Icon, Pill, primary, secondary } from '../../quiz-ui'
import ConfirmDialog from '../../confirm-dialog'
import { removeQuestion, saveQuestion } from '../actions'

type AdminQuestion = QuestionInput & { id: QuizQuestion['id'] }
const empty = (): QuestionInput => ({ prompt: '', topic: 'health', options: ['', '', '', ''], correct: '' })

export default function Dashboard({ questions, submissions }: { questions: AdminQuestion[]; submissions: number }) {
  const router = useRouter()
  const [editor, setEditor] = useState<{ id: AdminQuestion['id'] | null; input: QuestionInput } | null>(null)
  const [deleting, setDeleting] = useState<AdminQuestion | null>(null)
  const [filter, setFilter] = useState<Topic | 'all'>('all')
  const [query, setQuery] = useState('')
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const editing = Boolean(editor)
  const wasEditing = useRef(false)
  useEffect(() => {
    if (editing || wasEditing.current) heading.current?.focus()
    wasEditing.current = editing
  }, [editing])
  const shown = questions.filter(q => (filter === 'all' || q.topic === filter) && q.prompt.includes(query.trim()))
  const stats = [
    { label: 'إجمالي الأسئلة', count: questions.length, icon: 'list', tone: 'bg-[#f9e5ef] text-accent' },
    { label: 'المحاولات المكتملة', count: submissions, icon: 'trophy', tone: 'bg-[#eee5fb] text-[#604674]' },
    { label: 'الأسئلة في كل محاولة', count: Math.min(questions.length, QUIZ_LIMIT), icon: 'spark', tone: 'bg-[#fbeadd] text-[#794f39]' },
  ] as const

  function open(question?: AdminQuestion) {
    setError('')
    setFeedback('')
    setEditor({ id: question?.id ?? null, input: question ? { ...question, options: [...question.options] } : empty() })
  }
  function update(input: Partial<QuestionInput>) {
    setEditor(current => current && ({ ...current, input: { ...current.input, ...input } }))
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor) return
    setBusy(true); setError('')
    try {
      const result = await saveQuestion(editor.id, editor.input)
      if (result.error) { setError(result.error); return }
      setFeedback('تم حفظ السؤال.')
      setEditor(null)
      router.refresh()
    } catch {
      setError('تعذّر الاتصال. حاولي مرة أخرى.')
    } finally { setBusy(false) }
  }
  async function remove() {
    if (!deleting) return
    setBusy(true); setError('')
    try {
      const result = await removeQuestion(deleting.id)
      if (result.error) { setError(result.error); return }
      setDeleting(null)
      setFeedback('تم حذف السؤال.')
      router.refresh()
    } catch {
      setError('تعذّر الاتصال. حاولي مرة أخرى.')
    } finally { setBusy(false) }
  }

  return <div className="flex min-h-screen flex-col">
    <Header admin />
    <main className="mx-auto w-full max-w-[1184px] grow px-5 py-8 sm:px-8 sm:py-12">
      {editor ? <section className={`${card} mx-auto max-w-3xl p-5 sm:p-9`}>
        <Pill tone="purple">بنك الأسئلة</Pill>
        <h1 ref={heading} tabIndex={-1} className="mt-3 rounded-lg text-3xl font-black">{editor.id !== null ? 'تعديل السؤال' : 'إضافة سؤال جديد'}</h1>
        <p className="mt-2 text-base text-muted">أضيفي أربعة خيارات وحددي إجابة صحيحة واحدة.</p>
        <form onSubmit={save} className="mt-6 grid gap-5">
          <label className="grid gap-2 font-bold">نص السؤال
            <textarea className={`${field} resize-y`} rows={2} required maxLength={300} value={editor.input.prompt} onChange={e => update({ prompt: e.target.value })} />
          </label>
          <label className="grid gap-2 font-bold">الموضوع
            <select className={field} value={editor.input.topic} onChange={e => update({ topic: e.target.value as Topic })}>
              {Object.entries(topics).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </label>
          <fieldset className="grid gap-3">
            <legend className="pb-2 text-lg font-extrabold">الخيارات والإجابة الصحيحة</legend>
            <p className="text-sm font-medium text-muted">اختاري الدائرة بجانب الإجابة الصحيحة.</p>
            {editor.input.options.map((option, i) => <div key={i} className="flex items-center gap-2 sm:gap-3">
              <label className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-petal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
                <input type="radio" className="size-5 accent-accent" name="correct" required aria-label={`الخيار ${letters[i]} هو الإجابة الصحيحة`} checked={editor.input.correct === String(i)} onChange={() => update({ correct: String(i) })} />
              </label>
              <label className="flex min-w-0 grow items-center gap-2 font-bold sm:gap-3"><span>{letters[i]}</span>
                <input className={`${field} min-w-0`} aria-label={`نص الخيار ${letters[i]}`} value={option} required maxLength={180} onChange={e => update({ options: editor.input.options.map((a, j) => j === i ? e.target.value : a) })} />
              </label>
            </div>)}
          </fieldset>
          {error && <p className="rounded-xl bg-petal p-3 font-bold text-accent" role="alert">{error}</p>}
          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <button type="submit" disabled={busy} className={primary}><Icon name="check" size={17} />{busy ? 'جارٍ الحفظ…' : 'حفظ السؤال'}</button>
            <button type="button" disabled={busy} className={secondary} onClick={() => { setError(''); setEditor(null) }}>إلغاء</button>
          </div>
        </form>
      </section> : <>
        <section className="rounded-[30px] border border-line bg-[linear-gradient(110deg,#f1e8fb,#fdecf2,#fff4ee)] p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pill><Icon name="spark" size={16} /> مساحة المشرفات</Pill>
            <a href="/admin/logout" className={secondary}>تسجيل الخروج</a>
          </div>
          <h1 ref={heading} tabIndex={-1} className="mt-3 rounded-lg text-4xl font-black">لوحة التحكم</h1>
          <p className="mt-2 text-base font-medium text-muted">أديري بنك الأسئلة وتابعي لمحة عن نشاط الاختبار.</p>
        </section>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {stats.map(({ label, count, icon, tone }) => <article className={`${card} flex items-center gap-4 p-5`} key={label}>
            <span className={`${tone} grid size-12 shrink-0 place-items-center rounded-2xl`}><Icon name={icon} /></span>
            <div><h2 className="text-sm font-bold text-muted">{label}</h2><p className="text-3xl leading-none font-black">{n(count)}</p></div>
          </article>)}
        </div>
        <section className={`${card} mt-6 p-5 sm:p-7`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-2xl font-black">بنك الأسئلة</h2><p className="mt-1 text-sm text-muted">تظهر أقدم {n(QUIZ_LIMIT)} سؤالًا في كل محاولة عند تجاوز هذا العدد.</p></div>
            <button type="button" className={primary} onClick={() => open()}><Icon name="plus" size={18} /> إضافة سؤال</button>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input className={field} type="search" placeholder="ابحثي في نص السؤال…" aria-label="البحث في الأسئلة" value={query} onChange={e => setQuery(e.target.value)} />
            <select className={field} aria-label="تصفية حسب الموضوع" value={filter} onChange={e => setFilter(e.target.value as typeof filter)}>
              <option value="all">كل المواضيع</option>{Object.entries(topics).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </div>
          {feedback && <p role="status" className="mt-4 rounded-xl bg-[#eee8f8] p-3 font-bold">{feedback}</p>}
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {shown.map(question => <li key={question.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0 grow basis-56">
                <Pill tone={question.topic === 'road' ? 'purple' : 'pink'}>{topics[question.topic]}</Pill>
                <p className="mt-1.5 font-bold">{question.prompt}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className={secondary} aria-label={`تعديل: ${question.prompt}`} onClick={() => open(question)}><Icon name="pen" size={16} /> تعديل</button>
                <button type="button" className={secondary} aria-label={`حذف: ${question.prompt}`} onClick={() => { setError(''); setFeedback(''); setDeleting(question) }}><Icon name="trash" size={16} /> حذف</button>
              </div>
            </li>)}
          </ul>
          {!shown.length && <p className="mt-4 rounded-2xl bg-petal p-5 text-center font-bold text-muted">{questions.length ? 'لم نجد أسئلة تطابق بحثكِ.' : 'لا توجد أسئلة بعد. أضيفي أول سؤال للبدء.'}</p>}
        </section>
      </>}
    </main>
    {deleting && <ConfirmDialog title="حذف السؤال؟" busy={busy} onClose={() => setDeleting(null)}>
      <p id="dialog-copy" className="mt-3 text-muted">سيُحذف هذا السؤال من البنك ولن يظهر في المحاولات الجديدة.</p>
      <p className="mt-2 font-bold">{deleting.prompt}</p>
      {error && <p className="mt-3 text-accent" role="alert">{error}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" autoFocus disabled={busy} className={secondary} onClick={() => setDeleting(null)}>إلغاء</button>
        <button type="button" disabled={busy} className={primary} onClick={remove}>{busy ? 'جارٍ الحذف…' : 'نعم، احذفي السؤال'}</button>
      </div>
    </ConfirmDialog>}
    <Footer />
  </div>
}
