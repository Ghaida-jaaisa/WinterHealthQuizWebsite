'use client'

import { useEffect, useRef, useState } from 'react'
import { arabicNumber as n, letters, QUIZ_LIMIT, topics } from '@/lib/quiz-shared'
import { startQuiz, submitQuiz } from './quiz-actions'
import { card, Footer, Header, Icon, Pill, primary, secondary, WinterArt } from './quiz-ui'
import ConfirmDialog from './confirm-dialog'

type Attempt = Extract<Awaited<ReturnType<typeof startQuiz>>, { questions: unknown }>

const features = [
  { icon: 'heart', title: 'صحة الشتاء', description: 'عادات يومية بسيطة تساعدكِ على البقاء دافئة وبصحة جيدة في الجو البارد.', color: 'bg-[#f9e6f0] text-[#913960]', background: 'bg-[#fff7fa]!' },
  { icon: 'road', title: 'السلامة المرورية', description: 'خطوات ذكية للعبور والتنقّل بأمان في الأيام الممطرة.', color: 'bg-[#ede5fa] text-[#67477d]', background: 'bg-[#faf7ff]!' },
] as const

export default function StudentQuiz() {
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [result, setResult] = useState<{ score: number; total: number } | null>(null)
  const [dialog, setDialog] = useState<'submit' | 'reset' | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const active = Boolean(attempt || result)
  useEffect(() => {
    if (active) heading.current?.focus()
  }, [active, index, result, attempt])

  async function begin() {
    setBusy(true)
    setError('')
    try {
      const response = await startQuiz()
      if (!response.questions) { setError(response.error); return }
      setAttempt(response)
      setAnswers(Array(response.questions.length).fill(-1))
      setIndex(0)
      setResult(null)
    } catch {
      setError('تعذّر فتح الاختبار الآن. حاولي مرة أخرى.')
    } finally {
      setBusy(false)
    }
  }

  async function submit() {
    if (!attempt) return
    setBusy(true)
    setError('')
    try {
      const response = await submitQuiz(attempt.ticket, answers)
      if (typeof response.score !== 'number') { setError(response.error); return }
      setResult({ score: response.score, total: response.total })
      setAttempt(null)
      setAnswers([])
    } catch {
      setError('تعذّر إرسال الاختبار. حاولي مرة أخرى.')
    } finally {
      setDialog(null)
      setBusy(false)
    }
  }

  async function reset() {
    setDialog(null)
    await begin()
    heading.current?.focus()
  }

  const question = attempt?.questions[index]
  const total = attempt?.questions.length ?? 0
  const answered = answers.filter((value) => value >= 0).length
  const complete = answered === total
  const next = () => {
    if (index < total - 1) setIndex(index + 1)
    else if (!complete) setIndex(answers.findIndex((answer) => answer < 0))
    else setDialog('submit')
  }

  return <div className="flex min-h-screen flex-col">
    <Header home={!active} />
    {!active && <main className="mx-auto w-full max-w-[1184px] px-5 pt-7 pb-10 sm:px-8 sm:pt-10">
      <section aria-labelledby="welcome" className="relative isolate grid overflow-hidden rounded-[32px] border border-[#efdce9] bg-[linear-gradient(112deg,#f1e8fb_0%,#faeaf3_52%,#fff3ef_100%)] px-6 pt-8 sm:px-10 lg:min-h-[445px] lg:grid-cols-[1fr_1fr] lg:items-center lg:px-[60px] lg:py-5">
        <div aria-hidden="true" className="pointer-events-none absolute -end-12 -bottom-28 size-60 rounded-full border-[28px] border-white/30" />
        <div aria-hidden="true" className="pointer-events-none absolute -start-8 -top-12 size-36 rounded-full border-[22px] border-white/35" />
        <div className="relative z-10 mx-auto w-full max-w-lg lg:mx-0">
          <Pill><Icon name="spark" size={15} /> اختبار توعوي تفاعلي</Pill>
          <h1 id="welcome" className="mt-5 text-[clamp(2.25rem,8.5vw,3.75rem)] leading-[1.15] font-black lg:text-[clamp(3.35rem,5.2vw,4rem)]">
            شتاءٌ آمن،<br /><span className="text-accent">بخطواتٍ دافئة.</span>
          </h1>
          <p className="mt-4 max-w-[400px] text-base leading-[1.85] font-medium text-muted sm:text-lg">
            اختبري معلوماتكِ عن الصحة في الشتاء والسلامة على الطريق. رحلة قصيرة لعاداتٍ صغيرة تصنع فرقًا كبيرًا.
          </p>
          <button type="button" className={`${primary} mt-5 min-h-[54px]`} onClick={begin} disabled={busy}>
            {busy ? 'جارٍ فتح الاختبار…' : 'ابدئي الاختبار'} <Icon name="left" size={21} />
          </button>
          {error && <p role="alert" className="mt-3 rounded-xl bg-white/80 p-3 text-sm font-bold text-accent">{error}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-muted">
            <span className="inline-flex items-center gap-2"><Icon name="list" size={18} /> حتى {n(QUIZ_LIMIT)} سؤالًا</span>
            <span className="size-1 rounded-full bg-[#a6819a]" aria-hidden="true" />
            <span className="inline-flex items-center gap-2"><Icon name="clock" size={18} /> حوالي {n(5)} دقائق</span>
          </div>
        </div>
        <div className="relative mx-auto -mb-4 w-full max-w-[470px] lg:mb-0 lg:max-w-none"><WinterArt /></div>
      </section>
      <section id="about" className="scroll-mt-6 pt-9 sm:pt-11" aria-labelledby="about-heading">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-accent"><Icon name="spark" size={14} /> تعلّمي بطريقتكِ</span>
          <h2 id="about-heading" className="mt-1 text-3xl font-extrabold sm:text-[34px]">ماذا ينتظركِ في الاختبار؟</h2>
          <p className="mt-1.5 text-base font-medium text-muted">موضوعان مهمّان لتستمتعي بشتاءٍ أكثر أمانًا.</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {features.map(({ icon, title, description, color, background }) => (
            <article key={icon} className={`${card} ${background} flex items-start gap-4 p-5 sm:items-center sm:p-6`}>
              <span className={`${color} grid size-13 shrink-0 place-items-center rounded-[17px] sm:size-14`}><Icon name={icon} size={25} /></span>
              <div><h3 className="text-xl font-extrabold">{title}</h3><p className="mt-1 text-sm leading-relaxed font-medium text-muted sm:text-base">{description}</p></div>
            </article>
          ))}
        </div>
      </section>
    </main>}

    {question && <main className="mx-auto w-full max-w-[820px] grow px-5 py-8 sm:py-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Pill tone={question.topic === 'road' ? 'purple' : 'pink'}><Icon name={question.topic === 'road' ? 'road' : 'heart'} size={17} />{topics[question.topic]}</Pill>
        <button className={secondary} type="button" onClick={() => setDialog('reset')} disabled={busy}><Icon name="reset" size={16} /> إعادة الاختبار</button>
      </div>
      <section className={`${card} p-5 sm:p-9`}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-bold text-muted">
          <span>السؤال {n(index + 1)} من {n(total)}</span><span aria-live="polite">تمّت الإجابة عن {n(answered)} من {n(total)}</span>
        </div>
        <div role="progressbar" aria-label="الأسئلة المجاب عنها" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered} className="mt-2 h-2 overflow-hidden rounded-full bg-[#f2e7f1]">
          <div className="h-full rounded-full bg-accent motion-safe:transition-[width]" style={{ width: `${answered / total * 100}%` }} />
        </div>
        <h1 ref={heading} tabIndex={-1} id="question-heading" className="mt-7 rounded-lg text-[26px] leading-snug font-extrabold sm:text-[32px]">{question.prompt}</h1>
        <p className="mt-2 text-base font-medium text-muted">اختاري إجابة واحدة.</p>
        <fieldset aria-labelledby="question-heading" className="mt-5 grid gap-2.5">
          {question.options.map((option, optionIndex) => <label key={`${index}-${optionIndex}`} className="flex min-h-[57px] cursor-pointer items-center gap-3 rounded-2xl border border-line bg-[#fffcfe] p-2.5 pe-4 text-base font-bold transition hover:bg-petal has-checked:border-accent has-checked:bg-[#fcebf3] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent">
            <input type="radio" name={`question-${index}`} className="peer sr-only" aria-label={option} checked={answers[index] === optionIndex}
              onChange={() => setAnswers((current) => current.map((answer, i) => i === index ? optionIndex : answer))} />
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f1e9f7] text-[#654871] peer-checked:bg-accent peer-checked:text-white">{letters[optionIndex]}</span>
            <span className="grow">{option}</span>
            <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-[#a88ca5] text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-white"><Icon name="check" size={15} /></span>
          </label>)}
        </fieldset>
        {error && <p role="alert" className="mt-4 rounded-xl bg-petal p-3 font-bold text-accent">{error}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <button className={secondary} type="button" onClick={() => setIndex(index - 1)} disabled={!index || busy}><Icon name="right" size={16} /> السابق</button>
          {index < total - 1 || !complete
            ? <button className={primary} type="button" onClick={next} disabled={busy}>{index < total - 1 ? 'التالي' : 'الأسئلة المتبقية'} <Icon name="left" size={18} /></button>
            : <button className={primary} type="button" onClick={() => setDialog('submit')} disabled={busy}>إرسال الاختبار <Icon name="send" size={18} /></button>}
        </div>
      </section>
      <nav aria-label="أسئلة الاختبار" className="mt-5 flex flex-wrap justify-center gap-1.5">
        {attempt?.questions.map((_, i) => <button key={i} type="button" onClick={() => setIndex(i)}
          aria-current={index === i ? 'step' : undefined} aria-label={`السؤال ${n(i + 1)}${answers[i] >= 0 ? '، تمت الإجابة' : ''}`}
          className={`grid size-11 place-items-center rounded-full border text-sm font-bold ${index === i ? 'border-accent bg-accent text-white' : answers[i] >= 0 ? 'border-[#e0b6cb] bg-petal text-accent' : 'border-line bg-white text-muted'}`}>{n(i + 1)}</button>)}
      </nav>
      {complete && index < total - 1 && <div className="mt-4 text-center"><button type="button" className={secondary} onClick={() => setDialog('submit')} disabled={busy}>إرسال الاختبار <Icon name="send" size={17} /></button></div>}
    </main>}

    {result && <main className="mx-auto grid w-full max-w-[720px] grow content-center px-5 py-10">
      <section className={`${card} relative overflow-hidden bg-[linear-gradient(145deg,#fffafc,#f2eafb)] p-7 text-center sm:p-12`}>
        <div className="relative mx-auto grid size-24 place-items-center rounded-full bg-[#f6ddec] text-accent motion-safe:animate-[score-bloom_.55s_ease-out]">
          <span className="absolute -end-6 top-2"><Icon name="spark" size={26} /></span><Icon name="trophy" size={47} /><span className="absolute -start-5 bottom-1"><Icon name="spark" size={20} /></span>
        </div>
        <h1 tabIndex={-1} ref={heading} className="mx-auto mt-6 w-fit rounded-lg text-4xl font-black">أحسنتِ!</h1>
        <p className="mt-2 text-base font-medium text-muted">أكملتِ اختبار شتاء آمن. كل خطوة صغيرة تجعل شتاءكِ أكثر أمانًا.</p>
        <div className="mx-auto my-7 max-w-56 rounded-3xl border border-line bg-white px-6 py-5">
          <p className="text-base font-bold text-muted">نتيجتكِ النهائية</p>
          <p className="mt-2 text-5xl leading-none font-black text-accent" dir="ltr"><span>{n(result.score)}</span><span className="mx-1 text-3xl text-muted">/</span>{n(result.total)}</p>
        </div>
        <button type="button" onClick={begin} disabled={busy} className={primary}><Icon name="reset" size={18} />{busy ? 'جارٍ التحميل…' : 'أعيدي الاختبار'}</button>
        {error && <p role="alert" className="mt-3 font-bold text-accent">{error}</p>}
      </section>
    </main>}

    {dialog && <ConfirmDialog title={dialog === 'submit' ? 'إرسال الاختبار؟' : 'البدء من جديد؟'} busy={busy} onClose={() => setDialog(null)}>
      <p id="dialog-copy" className="mt-3 text-base leading-relaxed text-muted">{dialog === 'submit'
        ? 'بعد الإرسال، ستظهر درجتكِ النهائية فقط، ولن تتمكّني من تعديل إجاباتكِ.'
        : 'ستُحذف اختياراتكِ الحالية وتبدئين محاولة جديدة من السؤال الأول.'}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" autoFocus disabled={busy} className={secondary} onClick={() => setDialog(null)}>متابعة الاختبار</button>
        <button type="button" disabled={busy} className={primary} onClick={dialog === 'submit' ? submit : reset}>{busy ? 'جارٍ الإرسال…' : dialog === 'submit' ? 'نعم، أرسلي الاختبار' : 'نعم، ابدئي من جديد'}</button>
      </div>
    </ConfirmDialog>}
    <Footer />
  </div>
}
