import type { ReactNode } from 'react'

const icons = {
  snow: <path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m13 9-4 1 1 4M4 14l4 1-1 4m13-9-4-1 1-4" />,
  spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />,
  heart: <path d="M20.8 9c0 4-8.8 9-8.8 9s-8.8-5-8.8-9a4.7 4.7 0 0 1 8.8-2.2A4.7 4.7 0 0 1 20.8 9Z" />,
  road: <><path d="M8 3 3 21M16 3l5 18M12 3v3m0 4v4m0 4v3" /><path d="M3 21h18" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  list: <><rect x="5" y="4" width="14" height="17" rx="3" /><path d="M9 4V3h6v1M9 10h6m-6 4h6m-6 4h4" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
  left: <path d="M20 12H4m6-6-6 6 6 6" />,
  right: <path d="M4 12h16m-6-6 6 6-6 6" />,
  reset: <path d="M3 11a9 9 0 1 1 3 8M3 4v7h7" />,
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pen: <path d="m14 6 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15l-1 5Z" />,
  trash: <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" />,
  send: <path d="m3 4 18 8-18 8 3-8-3-8Zm3 8h15" />,
  trophy: <path d="M8 4h8v7a4 4 0 0 1-8 0V4Zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-4 0h8" />,
}

export function Icon({ name, size = 22 }: { name: keyof typeof icons; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{icons[name]}</svg>
}

export const primary = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-accent px-7 py-2.5 text-base font-bold text-white shadow-[0_7px_16px_#a32f6240] transition hover:bg-[#8e3058] disabled:cursor-not-allowed disabled:bg-[#715161] disabled:shadow-none'
export const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-2 text-sm font-bold text-ink transition hover:bg-petal disabled:cursor-not-allowed disabled:bg-[#f1eaf0]'
export const card = 'rounded-[28px] border border-line bg-white shadow-[0_10px_36px_#49304d09]'
export const field = 'min-h-12 w-full rounded-2xl border border-line bg-[#fffcfe] px-4 py-2 text-base text-ink'

export function Brand() {
  return <a href="/" className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl" aria-label="شتاء آمن، الرئيسية">
    <span className="grid size-10 place-items-center rounded-[14px] bg-[#f8e5ef] text-accent"><Icon name="snow" size={21} /></span>
    <span className="text-xl font-extrabold tracking-tight">شتاء آمن<span className="text-accent">.</span></span>
  </a>
}

export function Header({ home = false, admin = false }: { home?: boolean; admin?: boolean }) {
  return <header className="border-b border-line bg-white/85">
    <div className="mx-auto flex min-h-[74px] max-w-[1184px] flex-wrap items-center justify-between gap-x-4 px-5 sm:px-8">
      <Brand />
      {home && <nav aria-label="التنقّل الرئيسي" className="order-last flex w-full justify-center gap-8 sm:order-0 sm:w-auto">
        <a href="#" aria-current="page" className="flex min-h-11 items-center border-b-2 border-accent px-1 text-sm font-bold text-accent sm:min-h-[74px]">الرئيسية</a>
        <a href="#about" className="flex min-h-11 items-center border-b-2 border-transparent px-1 text-sm font-semibold text-muted hover:text-accent sm:min-h-[74px]">عن الاختبار</a>
      </nav>}
      <a className={secondary} href={admin ? '/' : '/studio'}><Icon name={admin ? 'right' : 'lock'} size={16} />{admin ? 'واجهة الطالبات' : 'دخول الإدارة'}</a>
    </div>
  </header>
}

export function Footer() {
  return <footer className="mx-auto mt-auto w-full max-w-[1184px] px-5 sm:px-8">
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-5 text-sm font-semibold text-muted">
      <span className="inline-flex items-center gap-2"><Icon name="snow" size={15} /> شتاء آمن</span>
      <span className="inline-flex items-center gap-2">لشتاءٍ أجمل وأكثر أمانًا <span className="text-accent"><Icon name="heart" size={16} /></span></span>
    </div>
  </footer>
}

export function Pill({ children, tone = 'pink' }: { children: ReactNode; tone?: 'pink' | 'purple' }) {
  return <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold ${tone === 'pink' ? 'bg-[#f9e6f0] text-[#873657]' : 'bg-[#ede7fb] text-[#604674]'}`}>{children}</span>
}

export function WinterArt() {
  return <svg aria-hidden="true" viewBox="0 0 520 425" className="mx-auto block w-full max-w-[520px]">
    <defs>
      <linearGradient id="art-orb" x2=".85" y2="1"><stop stopColor="#f8e5f1" /><stop offset="1" stopColor="#e7d9f8" /></linearGradient>
      <linearGradient id="art-pink" x2=".35" y2="1"><stop stopColor="#fac5db" /><stop offset="1" stopColor="#e788ad" /></linearGradient>
      <linearGradient id="art-cup" x2="1" y2="1"><stop stopColor="#fff9f3" /><stop offset="1" stopColor="#f4dbe9" /></linearGradient>
      <pattern id="art-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.25" fill="#ba9acb" opacity=".52" /></pattern>
      <filter id="art-shadow" x="-.4" y="-.4" width="1.8" height="1.8"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#a773a7" floodOpacity=".2" /></filter>
    </defs>
    <path d="M107 283C56 209 107 105 175 78c69-29 169-30 221 33 45 55 50 134 15 196-35 62-134 78-207 59-46-12-72-44-97-83Z" fill="url(#art-orb)" />
    <circle cx="112" cy="122" r="48" fill="url(#art-dots)" />
    <circle cx="390" cy="333" r="34" fill="url(#art-dots)" />
    <ellipse cx="260" cy="347" rx="167" ry="18" fill="#cfaad8" opacity=".25" />
    <g fill="none" stroke="#fff8ff" strokeWidth="2" opacity=".92">
      <path d="M112 269c28 17 51 22 76 20m157-189c30 4 50 16 63 32M187 91c20-9 42-13 66-12" strokeDasharray="3 8" strokeLinecap="round" />
      <path d="M104 237v30m-13-23 26 15m0-15-26 15m6-20 2 8-8 1m24-9-2 8 8 1" />
      <path d="M404 198v24m-10-18 20 12m0-12-20 12" />
    </g>
    <g fill="#fff9ff"><path d="M155 111q2 16 15 18-13 1-15 17-2-16-15-17 13-2 15-18Z"/><path d="M431 254q2 12 11 13-9 2-11 13-2-11-11-13 9-1 11-13Z"/><path d="M316 68q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11Z"/></g>
    <g fill="#d597c1"><circle cx="90" cy="201" r="4"/><circle cx="404" cy="100" r="3"/><circle cx="347" cy="325" r="3"/><circle cx="143" cy="302" r="3"/><circle cx="441" cy="175" r="3"/><path d="M76 141q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11Z"/></g>
    <g transform="rotate(12 333 125)">
      <path d="M308 132c-22 0-21-26-4-29 3-22 35-27 45-5 18-8 35 5 28 20-2 8-8 14-19 14Z" fill="#fef8ff" stroke="#d4b9e2" strokeWidth="1.5"/>
      <path d="M314 143l-4 8m23-8-5 11m24-11-4 8m-6 8-3 7" stroke="#ad91ca" strokeWidth="2.3" strokeLinecap="round" />
    </g>
    <g transform="rotate(-12 237 215)">
      <path d="M242 103v148c0 28 39 29 39 3" fill="none" stroke="#9a608c" strokeWidth="6" strokeLinecap="round" />
      <path d="M122 192c12-51 60-83 120-83 58 0 106 33 120 83-26-22-54-23-83 0-25-22-49-22-75 0-29-22-55-22-82 0Z" fill="url(#art-pink)" stroke="#c875a0" strokeWidth="2" filter="url(#art-shadow)" />
      <path d="M204 192c3-37 15-65 38-83-16 2-33 7-47 15-25 13-46 36-56 56 20-11 43-5 65 12Zm75 0c-2-38-15-65-37-83 40 1 76 24 97 68-18-8-39-4-60 15Z" fill="#f8c5dc" />
      <path d="M204 191c3-35 15-64 38-82 22 18 35 46 37 82M139 177c12-25 42-48 70-55" fill="none" stroke="#fff0f8" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      <circle cx="242" cy="106" r="3.5" fill="#b36c95" />
    </g>
    <g transform="rotate(11 371 269)" filter="url(#art-shadow)">
      <path d="M371 255v86" stroke="#9475ad" strokeWidth="8" strokeLinecap="round" />
      <rect x="338" y="231" width="66" height="66" rx="15" transform="rotate(45 371 264)" fill="#fff7eb" stroke="#c4a3ca" strokeWidth="1.6" />
      <rect x="346" y="239" width="50" height="50" rx="11" transform="rotate(45 371 264)" fill="none" stroke="#d68caf" strokeWidth="2" />
      <path d="M367 249l-8 29m17-29 8 29m-13-26v4m0 5v4m0 5v5" fill="none" stroke="#9b5e88" strokeWidth="2" strokeLinecap="round" />
    </g>
    <g transform="rotate(8 237 319)">
      <path d="M185 304c22-11 58-14 99-7 24 4 43 4 60-2l1 19c-23 9-48 8-70 4-46-8-67-5-83 8Z" fill="#cfa9e4" stroke="#ae87c9" strokeWidth="1.4" />
      <path d="M254 315c17 12 45 27 89 21l3 16c-38 9-76-2-101-22Z" fill="#dcbae8" stroke="#ae87c9" strokeWidth="1.4" />
      <path d="M340 299l14-5m-13 10 15-4m-14 9 15-4m-14 9 15-5m-15 30 14-2m-13 8 14-2m-14 8 14-2" stroke="#ae87c9" strokeWidth="2" strokeLinecap="round" />
      <path d="M193 317c23-11 51-12 93-4m-20 13c23 14 48 19 68 17" stroke="#f6e4fe" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
    <g transform="rotate(-8 165 288)" filter="url(#art-shadow)">
      <path d="M195 275c35-13 39 30 3 30" fill="none" stroke="#a76b98" strokeWidth="12" />
      <path d="M195 275c35-13 39 30 3 30" fill="none" stroke="#f9e1ed" strokeWidth="8" />
      <path d="M123 263h77l-4 47q-4 18-34 18-30 0-35-18Z" fill="url(#art-cup)" stroke="#bf91b3" strokeWidth="1.6" />
      <ellipse cx="161.5" cy="263" rx="38.5" ry="8" fill="#fff1f3" stroke="#bf91b3" strokeWidth="1.6" />
      <ellipse cx="161.5" cy="264" rx="30" ry="4.5" fill="#bd879b" />
      <path d="M162 303c-3-2-13-8-13-13 0-7 10-9 13-2 5-6 14-5 14 2 0 5-10 11-14 13Z" fill="#e58eb4" />
      <path d="M146 246c-7-9 8-10 5-18m15 21c-12-12 10-13 5-25" stroke="#ab83b1" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
    <g fill="#f8eefb" stroke="#d1afd9" strokeWidth="1.5">
      <path d="M435 299c-12-9-3-20 4-14 6-8 17 2-4 14Z"/>
      <path d="M115 344c-13-7-7-18 1-14 4-9 16-2-1 14Z"/>
    </g>
  </svg>
}
