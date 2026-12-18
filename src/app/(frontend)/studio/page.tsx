import { card, Footer, Header, Icon, Pill, primary, secondary } from '../quiz-ui'

export const metadata = { title: 'دخول الإدارة | شتاء آمن' }

export default function StudioSignIn() {
  return <div className="flex min-h-screen flex-col">
    <Header admin />
    <main className="mx-auto grid w-full max-w-[590px] grow content-center px-5 py-10">
      <section className={`${card} bg-[linear-gradient(150deg,#fff,#faf0fa)] px-6 py-9 text-center sm:px-12 sm:py-12`}>
        <div className="mx-auto mb-5 grid size-20 place-items-center rounded-[26px] bg-[#f3e5f7] text-[#725184]"><Icon name="lock" size={34} /></div>
        <Pill tone="purple">للمشرفات فقط</Pill>
        <h1 className="mt-4 text-4xl font-black">دخول الإدارة</h1>
        <p className="mt-2 text-base leading-relaxed font-medium text-muted">سجّلي الدخول بحساب الإدارة لإضافة الأسئلة ومتابعة إحصاءات الاختبار.</p>
        <a href="/admin/login?redirect=%2Fstudio%2Fdashboard" className={`${primary} mt-6 w-full`}>تسجيل الدخول بحساب Figma <Icon name="left" size={18} /></a>
        <a href="/studio/dashboard" className={`${secondary} mt-3 w-full`}>الانتقال إلى لوحة التحكم</a>
        <p className="mt-5 text-sm font-medium text-muted">هذه الصفحة مخصّصة للحسابات التي تملك صلاحية إدارة المشروع.</p>
      </section>
    </main>
    <Footer />
  </div>
}
