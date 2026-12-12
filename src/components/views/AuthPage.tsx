import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Search, Play, Pause, Gift, ShieldCheck, Wallet } from 'lucide-react';
import { loginWithGoogle } from '../../lib/firebase';
import { Language } from '../../types';
import type { AppIdentity } from '../../services/appIdentityClient';

interface AuthPageProps {
  lang: Language;
  basicTrialDays?: number | null;
  onToggleLanguage?: () => void;
  onOpenOffers: () => void;
  onOpenDemo?: () => void;
  simulation?: boolean;
  onSimulatedSignIn?: () => void;
  identity?: AppIdentity;
}

export const AuthPage: React.FC<AuthPageProps> = ({ lang, basicTrialDays = null, onToggleLanguage, onOpenOffers, onOpenDemo, simulation = false, onSimulatedSignIn, identity }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAr = lang === 'ar';
  const appName = (isAr ? identity?.appNameAr : identity?.appNameEn) || 'My Bucket';

  const handleGoogleSignIn = async () => {
    if (simulation) { onSimulatedSignIn?.(); return; }
    setErrorMsg(null);
    setIsLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error('Google Sign-in error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(isAr ? 'تعذر إتمام الدخول بحساب جوجل. برجاء المحاولة مرة أخرى.' : 'Google sign-in failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f7fbf9] text-emerald-950 dark:bg-slate-950 dark:text-slate-100">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-emerald-700 font-black text-white">
            {identity?.icon192Url ? <img src={identity.icon192Url} alt="" className="size-full object-contain" /> : <Wallet className="size-5" aria-hidden="true" />}
          </span>
          <span className="font-black">{appName}</span>
        </div>
        <button onClick={onOpenOffers} className="ms-auto flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
          <Gift size={17}/>{isAr ? 'العروض' : 'Offers'}
        </button>
        {onToggleLanguage && <button type="button" onClick={onToggleLanguage}
          className="min-h-11 rounded-xl border border-slate-200 px-3 text-xs font-bold dark:border-slate-700">
          {isAr ? 'English' : 'عربي'}
        </button>}
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-8 sm:px-8 lg:min-h-[75vh] lg:grid-cols-2 lg:gap-20">
        <section className="space-y-5">
          <h1 className="text-4xl font-black leading-[1.35] sm:text-5xl lg:text-6xl">
            {isAr ? 'قولها بطريقتك،' : 'Say it your way.'}
            <span className="block text-emerald-700 dark:text-emerald-300">{isAr ? 'وتابع فلوسك.' : 'Track your money.'}</span>
          </h1>
          <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">{isAr ? 'اكتب أو اتكلم. سجّل مصروف أو دخل، حوّل بين حساباتك، واسأل عن فلوسك في أي وقت.' : 'Type or speak to log expenses, record income, track transfers or ask about your spending.'}</p>
          {onOpenDemo && <>
            <button onClick={onOpenDemo} className="min-h-14 w-full rounded-2xl bg-emerald-700 font-extrabold text-white shadow-lg shadow-emerald-800/10 hover:bg-emerald-800">{isAr ? 'جرّب مجانًا من غير تسجيل' : 'Try free without signing in'}</button>
            <p className="-mt-3 text-center text-xs text-slate-600 dark:text-slate-300">{isAr ? 'بيانات التجربة مؤقتة وبتبدأ من جديد مع تحديث الصفحة.' : 'Temporary sample data resets on refresh.'}</p>
          </>}
          {errorMsg && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{errorMsg}</p>}
          <button id="btn-auth-page-google" type="button" onClick={handleGoogleSignIn} disabled={isLoading}
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl border border-emerald-800/30 bg-white px-4 text-sm font-extrabold text-emerald-950 hover:bg-emerald-50 disabled:opacity-60">
                <svg aria-hidden="true" className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
            <span>{simulation ? (isAr ? 'محاكاة المتابعة بحساب Google' : 'Simulate Google sign-in') : isLoading ? (isAr ? 'جاري الاتصال...' : 'Connecting…') : (isAr ? 'المتابعة بحساب Google' : 'Continue with Google')}</span>
          </button>
          <p className="-mt-3 flex items-center justify-center gap-2 text-center text-sm">
            <ShieldCheck size={16}/>
            {basicTrialDays == null || basicTrialDays <= 0
              ? (isAr ? 'سجّل لحفظ بياناتك على حسابك' : 'Sign in to save your data')
              : isAr ? `خطة Basic مجانًا لمدة ${basicTrialDays.toLocaleString('ar-EG')} يومًا من التسجيل` : `Basic is free for ${basicTrialDays} days after signup`}
          </p>
        </section>
        <Examples isAr={isAr}/>
      </main>
    </div>
  );
};

function Examples({isAr}: {isAr: boolean}) {
  const [index, select] = useState(0);
  const [playing, setPlaying] = useState(() => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const items = isAr ? [
    ['مصروف','دفعت ٥٠ بنزين من الكاش','مواصلات وبنزين','−٥٠ ج.م','٢٤٬٩٥٠'],
    ['دخل','قبضت المرتب ١٨ ألف في البنك','المرتب','+١٨٬٠٠٠ ج.م','٤٣٬٠٠٠'],
    ['تحويل','حوّلت ٢٠٠٠ من البنك للكاش','من البنك للكاش','٢٬٠٠٠ ج.م','٢٥٬٠٠٠'],
    ['استعلام','صرفت كام على الأكل الشهر ده؟','طعام ومشروبات','١٬٢٥٠ ج.م','٢٥٬٠٠٠']
  ] : [
    ['Expense','Paid 50 for gas in cash','Transport & fuel','−50 EGP','24,950'],
    ['Income','Got my 18,000 salary in the bank','Salary','+18,000 EGP','43,000'],
    ['Transfer','Moved 2,000 from bank to cash','Bank to cash','2,000 EGP','25,000'],
    ['Ask','How much did I spend on food this month?','Food & drinks','1,250 EGP','25,000']
  ];
  const count = items.length;
  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => select(i => (i + 1) % count), 5500);
    return () => window.clearInterval(timer);
  }, [playing, count]);
  const [, phrase, category, amount, balance] = items[index];
  const Icon = [ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Search][index];
  return (
    <section className="relative isolate min-w-0">
      <div className="absolute inset-0 -z-10 rounded-full bg-emerald-300/35 blur-3xl"/>
      <div className="space-y-5 rounded-[2rem] border border-emerald-900/10 bg-white p-4 shadow-2xl shadow-emerald-950/10 sm:p-7 dark:bg-slate-900">
        <div className="flex items-center justify-between text-sm font-bold">
          {isAr ? 'أمثلة تفاعلية' : 'Interactive examples'}
          <button className="flex items-center gap-2 text-xs" onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={15}/> : <Play size={15}/>}
            {playing ? (isAr ? 'إيقاف مؤقت' : 'Pause') : (isAr ? 'تشغيل' : 'Play')}
          </button>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-emerald-800 to-emerald-950 p-6 text-white">
          <div className="text-sm text-emerald-100">{isAr ? 'الرصيد المتاح' : 'Available balance'}</div>
          <div className="mt-2 text-3xl font-black">{balance} <small className="text-base">{isAr ? 'ج.م' : 'EGP'}</small></div>
          <svg aria-hidden="true" className="absolute end-0 top-0 h-full w-1/3 text-emerald-300/60" viewBox="0 0 140 100" fill="none">
            <path d="M-5 77 Q25 40 46 58 T88 42 T150 20" stroke="currentColor" strokeWidth="4"/>
            <circle cx="88" cy="42" r="6" fill="white"/>
          </svg>
        </div>
        <div className="grid grid-cols-4 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
          {items.map(([label], i) => <button key={label} aria-pressed={i === index}
            onClick={() => {select(i); setPlaying(false);}}
            className="min-h-11 rounded-xl text-xs font-bold aria-pressed:bg-emerald-700 aria-pressed:text-white sm:text-sm">{label}</button>)}
        </div>
        <div aria-live={playing ? 'off' : 'polite'}>
          <p className="flex min-h-20 items-center rounded-2xl rounded-ss-sm bg-emerald-50 px-4 font-bold text-emerald-950">{phrase}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-bold">
            <Icon size={20}/>{category}
            <bdi className={index === 0 ? 'ms-auto text-rose-600 dark:text-rose-300' : 'ms-auto text-emerald-700 dark:text-emerald-300'}>{amount}</bdi>
          </div>
        </div>
      </div>
    </section>
  );
}
