import { useState, useMemo } from 'react';
import { CalendarDays, Eye, EyeOff, ArrowUpRight, TrendingUp, TrendingDown, Info, ChevronLeft, ArrowLeftRight } from 'lucide-react';
import { FinancialAccount, Transaction, Language } from '../types';
import { formatAccountBalance } from '../utils/formatBalance';

import { spendingRatio } from '../utils/spendingRatio';

const meterColors = {
  green: 'bg-emerald-300',
  yellow: 'bg-yellow-300',
  orange: 'bg-orange-400',
  red: 'bg-red-400',
};

type Indicator = 'income' | 'balance' | 'distribution';

interface HomeFinancialOverviewProps {
  accounts: FinancialAccount[];
  transactions: Transaction[];
  lang: Language;
  onViewTransactions?: (period: 'today' | 'month', currency: string) => void;
  onViewAccounts?: () => void;
  onOpenCurrencyConverter?: () => void;
  userId?: string;
  simulation?: boolean;
}

export function HomeFinancialOverview({
  accounts,
  transactions,
  lang,
  onViewTransactions,
  onViewAccounts,
  onOpenCurrencyConverter,
  userId,
  simulation = false,
}: HomeFinancialOverviewProps) {
  const isAr = lang === 'ar';
  const [isBalanceHidden, setIsBalanceHidden] = useState<boolean>(() => {
    return simulation ? false : localStorage.getItem('hide_financial_balance') === 'true';
  });

  const toggleHideBalance = () => {
    const next = !isBalanceHidden;
    if (!simulation) {
      localStorage.setItem('hide_financial_balance', String(next));
      window.dispatchEvent(new Event('mybucket-balance-visibility'));
    }
    setIsBalanceHidden(next);
  };

  // Group balances by currency
  const balancesByCurrency: Record<string, number> = useMemo(() => {
    const map: Record<string, number> = {};
    accounts.forEach((acc) => {
      if (acc.linkedBankId || acc.type === 'credit') return;
      const curr = acc.currency || 'EGP';
      map[curr] = (map[curr] || 0) + (acc.balance || 0);
    });
    return map;
  }, [accounts]);

  // Selected currency is a view preference and never changes stored balances.
  const accountCurrencies = useMemo(() => Array.from(new Set(accounts.map(account => account.currency || 'EGP'))), [accounts]);
  const key = 'mybucket_currency_' + (userId || 'guest');
  const [currency, setCurrency] = useState(() => simulation ? 'EGP' : localStorage.getItem(key) || 'EGP');
  const primaryCurrency = accountCurrencies.includes(currency) ? currency : (accountCurrencies[0] || 'EGP');
  const selectCurrency = (value: string) => { setCurrency(value); if (!simulation) localStorage.setItem(key, value); };
  const primaryTotal = balancesByCurrency[primaryCurrency] ?? 0;
  const otherCurrencies = Object.entries(balancesByCurrency).filter(([curr]) => curr !== primaryCurrency);

  // Today and Month calculations
  const { todayExpenses, monthExpenses, todayCount } = useMemo(() => {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let todayExp = 0;
    let todayCnt = 0;
    let monthExp = 0;

    transactions.forEach((tx) => {
      if (tx.type === 'expense' && tx.currency === primaryCurrency) {
        if (tx.date === todayStr) {
          todayExp += tx.amount;
          todayCnt += 1;
        }
        if (tx.date.startsWith(monthPrefix)) {
          monthExp += tx.amount;
        }
      }
    });

    return {
      todayExpenses: todayExp,
      todayCount: todayCnt,
      monthExpenses: monthExp,
    };
  }, [transactions, primaryCurrency]);

  // Income/expense comparison for the current calendar month. Transfers are excluded.
  // Do not combine currencies without conversion.
  const monthlyComparison = useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    let income = 0;
    let expense = 0;
    let otherCurrency = false;
    for (const tx of transactions) {
      if (!tx.date.startsWith(prefix) || tx.type === 'transfer') continue;
      if (tx.currency !== primaryCurrency) { otherCurrency = true; continue; }
      if (tx.type === 'income') income += tx.amount;
      if (tx.type === 'expense') expense += tx.amount;
    }
    const combined = income + expense;
    return { income, expense, otherCurrency,
      incomePct: combined > 0 ? income / combined * 100 : 0,
      expensePct: combined > 0 ? expense / combined * 100 : 0,
      hasData: combined > 0 };
  }, [transactions, primaryCurrency]);

  // Real recent spending: seven calendar days for monthly mini chart,
  // and the last five expenses recorded today for the daily mini chart.
  const spendingSparklines = useMemo(() => {
    const now = new Date();
    const dayKey = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    const lastSeven = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
      return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
    });
    const amounts = new Map(lastSeven.map(date => [date, 0]));
    const todayOperations: Transaction[] = [];
    for (const tx of transactions) {
      if (tx.type !== 'expense' || tx.currency !== primaryCurrency) continue;
      if (amounts.has(tx.date)) amounts.set(tx.date, (amounts.get(tx.date) || 0) + tx.amount);
      if (tx.date === dayKey) todayOperations.push(tx);
    }
    const daily = todayOperations
      .sort((a,b) => (a.dateTime || a.createdAt || '').localeCompare(b.dateTime || b.createdAt || ''))
      .slice(-5)
      .map(tx => tx.amount);
    return { weekly: lastSeven.map(key => amounts.get(key) || 0), daily };
  }, [transactions, primaryCurrency]);
  const currentMonthLabel = new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });

  const formatNumber = (val: number) => {
    return new Intl.NumberFormat(isAr ? 'ar-EG' : 'en-US', {
      maximumFractionDigits: 2,
    }).format(val);
  };

  // Scale longer formatted amounts while retaining a scroll fallback for extreme values.
  const amountSize = (text: string, base: string) => ({
    fontSize: `max(10px, calc(${base} * ${Math.min(1, 7 / Math.max(text.length, 1))}))`,
  });

  const currencyLabel = isAr && primaryCurrency === 'EGP' ? 'ج.م' : primaryCurrency;
  const percent = (value: number) => new Intl.NumberFormat(isAr ? 'ar-EG' : 'en-US', { maximumFractionDigits: 1 }).format(value);

  const indicatorKey = 'mybucket_indicator_' + (userId || 'guest');
  const [indicator, setIndicator] = useState<Indicator>(() => {
    const stored = simulation ? null : localStorage.getItem(indicatorKey);
    return stored === 'balance' || stored === 'distribution' ? stored : 'income';
  });
  const byIncome = indicator === 'income';
  const ratio = spendingRatio(monthlyComparison.expense, byIncome ? monthlyComparison.income : primaryTotal);
  const difference = Math.round((monthlyComparison.income - monthlyComparison.expense) * 100) / 100;
  const differenceLabel = difference < 0
    ? (isAr ? 'تجاوزت دخل الشهر بمقدار' : 'Over monthly income by')
    : (isAr ? 'المتبقي من دخل الشهر' : 'Monthly income remaining');

  const monthBarsMax = Math.max(1, ...spendingSparklines.weekly);
  const todayBarsMax = Math.max(1, ...spendingSparklines.daily);

  return (
    <section className="@container w-full min-w-0 space-y-2" aria-label={isAr ? 'ملخص الوضع المالي' : 'Financial overview'}>
      <div className="rounded-[24px] bg-emerald-950 px-4 py-4 text-white shadow-md shadow-emerald-950/10 sm:px-6"
        style={{ backgroundImage: 'repeating-radial-gradient(circle at 0 0, transparent 0 19px, rgb(255 255 255 / 5%) 20px 21px), linear-gradient(115deg, #08735a, #00382b)' }}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <span className="sr-only">{isAr ? 'الوضع المالي' : 'Financial overview'}</span>
            {isAr ? 'إجمالي الرصيد المتاح' : 'Total available balance'}
            <button type="button" onClick={toggleHideBalance}
              aria-label={isBalanceHidden ? (isAr ? 'إظهار الأرقام' : 'Show amounts') : (isAr ? 'إخفاء الأرقام' : 'Hide amounts')}
              className="shrink-0 rounded-full p-2 text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-emerald-500">
              {isBalanceHidden ? <EyeOff size={19}/> : <Eye size={19}/>}
            </button>
          </h2>
          <select
            aria-label={isAr ? 'اختيار عملة الوضع المالي' : 'Select financial overview currency'}
            title={isAr ? 'العملات الموجودة في حساباتك فقط' : 'Currencies in your accounts only'}
            value={accountCurrencies.length ? primaryCurrency : ''}
            onChange={event => selectCurrency(event.target.value)}
            disabled={accountCurrencies.length === 0}
            className="max-w-[40%] min-h-10 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-950 disabled:opacity-60"
          >
            {accountCurrencies.length === 0 && <option value="">{isAr ? 'لا توجد عملات' : 'No currencies'}</option>}
            {accountCurrencies.map(code => <option key={code} value={code}>{code}</option>)}
          </select>
        </div>
        <div className="mt-1 py-1 flex items-baseline gap-x-1 whitespace-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <strong dir="ltr" style={amountSize(isBalanceHidden ? '••••' : formatAccountBalance(primaryTotal, lang), 'clamp(30px, 9cqw, 42px)')} className="inline-block whitespace-nowrap font-black leading-none tracking-tight tabular-nums text-white">
            {isBalanceHidden ? '••••' : formatAccountBalance(primaryTotal, lang)}
          </strong>
          {!isBalanceHidden && <span className="text-base @min-[660px]:text-base font-semibold text-white">{currencyLabel}</span>}
        </div>
        {!isBalanceHidden && otherCurrencies.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">{otherCurrencies.map(([curr,amt])=><span key={curr} className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] text-slate-700">{formatAccountBalance(amt,lang)} {curr}</span>)}</div>
        )}
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <div className="min-w-0">
            <div className="flex min-h-8 @min-[365px]:min-h-5 items-center gap-1 text-emerald-100">
              <span className="flex shrink-0 items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-800"><TrendingUp size={12}/></span>
              <span className="min-w-0 text-xs @min-[660px]:text-sm font-bold leading-4">{isAr ? 'دخل الشهر' : 'Monthly income'}</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <strong dir="ltr" style={amountSize(isBalanceHidden ? '••••' : formatNumber(monthlyComparison.income), 'clamp(16px, 4.5cqw, 21px)')} className="whitespace-nowrap font-black tabular-nums leading-tight text-white">{isBalanceHidden ? '••••' : formatNumber(monthlyComparison.income)}</strong>
              <span className="text-xs text-white/85">{currencyLabel}</span>
            </div>
            {indicator === 'distribution' && !isBalanceHidden && monthlyComparison.incomePct < 21 && <p className="text-xs font-bold text-emerald-100">{percent(monthlyComparison.incomePct)}%</p>}
          </div>
          <div className="min-w-0 border-s border-white/25 ps-4">
            <div className="flex min-h-8 @min-[365px]:min-h-5 items-center gap-1 text-rose-100">
              <span className="flex shrink-0 items-center justify-center w-5 h-5 rounded-full bg-rose-100 text-rose-700"><TrendingDown size={12}/></span>
              <span className="min-w-0 text-xs @min-[660px]:text-sm font-bold leading-4">{isAr ? 'مصروف الشهر' : 'Monthly expenses'}</span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <strong dir="ltr" style={amountSize(isBalanceHidden ? '••••' : formatNumber(monthlyComparison.expense), 'clamp(16px, 4.5cqw, 21px)')} className="whitespace-nowrap font-black tabular-nums leading-tight text-white">{isBalanceHidden ? '••••' : formatNumber(monthlyComparison.expense)}</strong>
              <span className="text-xs text-white/85">{currencyLabel}</span>
            </div>
            {indicator === 'distribution' && !isBalanceHidden && monthlyComparison.expensePct < 21 && <p className="text-xs font-bold text-rose-100">{percent(monthlyComparison.expensePct)}%</p>}
          </div>
        </div>
        {monthlyComparison.otherCurrency && <p className="mt-2 text-xs leading-4 text-white/85">{isAr ? 'المقارنة بعملة ' + primaryCurrency + ' فقط، دون تحويل العملات.' : 'Only ' + primaryCurrency + ' is compared; currencies are not combined.'}</p>}
        <div className="mt-3 flex items-center gap-2 border-t border-white/20 pt-2">
          <select
            aria-label={isAr ? 'اختيار المؤشر المالي' : 'Financial indicator'}
            className="min-h-10 min-w-0 flex-1 rounded-xl border border-white/25 bg-white/10 px-2 text-xs font-bold text-white focus-visible:outline-2"
            value={indicator}
            onChange={event => {
              const next = event.target.value as Indicator;
              setIndicator(next);
              if (!simulation) localStorage.setItem(indicatorKey, next);
            }}>
            <option className="bg-white text-emerald-950" value="income">{isAr ? 'المصروف من الدخل الشهري' : 'Spending vs monthly income'}</option>
            <option className="bg-white text-emerald-950" value="balance">{isAr ? 'المصروف من الرصيد المتاح' : 'Spending vs available balance'}</option>
            <option className="bg-white text-emerald-950" value="distribution">{isAr ? 'توزيع الدخل والمصروفات' : 'Income and expense split'}</option>
          </select>
          {indicator === 'distribution' && (
            <span title={isAr ? 'النسب من مجموع دخل الشهر ومصروفاته دون التحويلات' : 'Shares of combined monthly income and expenses, excluding transfers'}>
              <Info size={16} />
            </span>
          )}
        </div>
        {isBalanceHidden ? (
          <p className="mt-2 text-xs">{isAr ? 'الأرقام مخفية' : 'Amounts hidden'}</p>
        ) : indicator === 'distribution' ? (
          <div className="mt-1.5 flex h-5 w-full overflow-hidden rounded-full bg-slate-200" role="img"
            aria-label={(isAr ? 'الدخل ' + percent(monthlyComparison.incomePct) + ' بالمائة، المصروفات ' + percent(monthlyComparison.expensePct) + ' بالمائة' : 'Income ' + percent(monthlyComparison.incomePct) + ' percent, expenses ' + percent(monthlyComparison.expensePct) + ' percent')}>
            {monthlyComparison.hasData ? (
              <>
                <div style={{width: monthlyComparison.incomePct + '%'}} className="flex min-w-0 items-center justify-center bg-gradient-to-l from-emerald-200 to-emerald-300 text-[10px] sm:text-xs font-black text-slate-950">
                  {monthlyComparison.incomePct >= 21 ? percent(monthlyComparison.incomePct) + '%' : ''}
                </div>
                <div style={{width: monthlyComparison.expensePct + '%'}} className="flex min-w-0 items-center justify-center bg-gradient-to-l from-rose-200 to-rose-300 text-[10px] sm:text-xs font-black text-slate-950">
                  {monthlyComparison.expensePct >= 21 ? percent(monthlyComparison.expensePct) + '%' : ''}
                </div>
              </>
            ) : <span className="m-auto text-[11px] text-slate-500">{(isAr ? 'لا توجد عمليات خلال الشهر' : 'No transactions this month')}</span>}
          </div>
        ) : ratio ? (
          <div className="mt-2 space-y-2 text-xs" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span>{byIncome
                ? (isAr ? 'استهلكت من دخل الشهر' : 'Monthly income spent')
                : (isAr ? 'مصروف الشهر مقارنة برصيدك الحالي' : 'Monthly spending vs current balance')}</span>
              <strong className="text-base tabular-nums">{percent(ratio.value)}%</strong>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <div className={'h-full rounded-full ' + meterColors[ratio.tone]} style={{ width: ratio.width + '%' }} />
            </div>
            {byIncome && (
              <p>{differenceLabel} <strong>{formatNumber(Math.abs(difference))} {currencyLabel}</strong></p>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs">{byIncome
            ? (isAr ? 'سجّل دخلًا لهذا الشهر لعرض النسبة.' : 'Record income this month to see the percentage.')
            : (isAr ? 'تظهر النسبة لما يكون الرصيد المتاح أكبر من صفر.' : 'The ratio requires a positive available balance.')}</p>
        )}
        <div className="mt-3 flex gap-2">
          {onViewAccounts && (
            <button type="button" onClick={onViewAccounts}
              className="flex flex-1 justify-center min-h-10 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2 sm:px-2.5 text-xs sm:text-xs font-bold text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-emerald-500">
              <span>{isAr ? 'تفاصيل الحسابات' : 'Account details'}</span>
              <ArrowUpRight size={13} className={isAr ? 'rotate-[-90deg]' : ''} aria-hidden="true" />
            </button>
          )}
          {onOpenCurrencyConverter && (
            <button type="button" onClick={onOpenCurrencyConverter}
              className="flex flex-1 justify-center min-h-10 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2 sm:px-2.5 text-xs sm:text-xs font-bold text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-emerald-500">
              <span>{isAr ? 'محول العملات' : 'Currency converter'}</span>
              <ArrowLeftRight size={13} className="shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <button type="button" onClick={() => onViewTransactions?.('today', primaryCurrency)}
          className="min-w-0 rounded-[16px] border border-amber-100 bg-gradient-to-br from-[#FFF9EE] via-white to-[#FFF9EC] px-2.5 py-1.5 text-start @min-[490px]:md:pointer-fine:flex @min-[490px]:md:pointer-fine:flex-row-reverse @min-[490px]:md:pointer-fine:items-center @min-[490px]:md:pointer-fine:gap-3 hover:border-amber-300 focus-visible:outline-2 focus-visible:outline-amber-500">
          <div className="flex min-w-0 items-start gap-2 @min-[490px]:md:pointer-fine:flex-1 @min-[490px]:md:pointer-fine:flex-row-reverse">
            <span className="shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-amber-100 text-amber-600"><CalendarDays size={17}/></span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center justify-between gap-2">
                <span className="text-[11px] sm:text-sm font-extrabold leading-4 text-slate-950">{isAr ? 'مصروف اليوم' : "Today's expenses"}</span>
                <ChevronLeft aria-hidden="true" className={'shrink-0 h-4 w-4 text-slate-700 ' + (!isAr ? 'rotate-180' : '')} />
              </div>
              <div className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <strong dir="ltr" style={amountSize(isBalanceHidden ? '••••' : formatNumber(todayExpenses), 'clamp(13px, 2.4cqw, 19px)')} className="whitespace-nowrap leading-tight font-black text-slate-950 tabular-nums">{isBalanceHidden ? '••••' : formatNumber(todayExpenses)}</strong>
                <span className="text-[10px] text-slate-600">{currencyLabel}</span>
              </div>
              <span className="mt-0.5 inline-flex rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">{todayCount === 0
                ? (isAr ? 'لا توجد عمليات صرف اليوم' : 'No expenses today')
                : (isAr ? `عدد العمليات: ${formatNumber(todayCount)}` : `Transactions: ${formatNumber(todayCount)}`)}</span>
            </div>
          </div>
          {spendingSparklines.daily.length > 0 && <div className="flex mt-1 items-center @min-[490px]:md:pointer-fine:mt-0 @min-[490px]:md:pointer-fine:w-[30%] @min-[490px]:md:pointer-fine:shrink-0 @min-[490px]:md:pointer-fine:border-s @min-[490px]:md:pointer-fine:border-slate-200 @min-[490px]:md:pointer-fine:ps-3">
            <div className="flex max-w-full h-6 items-end gap-[3px]" aria-label={isAr ? 'مبالغ العمليات اليوم' : 'Today transaction amounts'}>
              {spendingSparklines.daily.map((amount,i)=><span key={i} className="w-2.5 rounded-t-full bg-amber-400" style={{height: (isBalanceHidden ? 3 : amount > 0 ? 5 + 18 * amount / todayBarsMax : 3) + 'px'}} />)}
            </div>
          </div>}
        </button>
        <button type="button" onClick={() => onViewTransactions?.('month', primaryCurrency)}
          className="min-w-0 rounded-[16px] border border-rose-100 bg-gradient-to-br from-[#FFF5F6] via-white to-[#FFF6F7] px-2.5 py-1.5 text-start @min-[490px]:md:pointer-fine:flex @min-[490px]:md:pointer-fine:flex-row-reverse @min-[490px]:md:pointer-fine:items-center @min-[490px]:md:pointer-fine:gap-3 hover:border-rose-300 focus-visible:outline-2 focus-visible:outline-rose-400">
          <div className="flex min-w-0 items-start gap-2 @min-[490px]:md:pointer-fine:flex-1 @min-[490px]:md:pointer-fine:flex-row-reverse">
            <span className="shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-rose-100 text-rose-500"><CalendarDays size={17}/></span>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center justify-between gap-2">
                <span className="text-[11px] sm:text-sm font-extrabold leading-4 text-slate-950">{isAr ? 'مصروف الشهر' : 'Monthly expenses'}</span>
                <ChevronLeft aria-hidden="true" className={'shrink-0 h-4 w-4 text-slate-700 ' + (!isAr ? 'rotate-180' : '')} />
              </div>
              <div className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <strong dir="ltr" style={amountSize(isBalanceHidden ? '••••' : formatNumber(monthExpenses), 'clamp(13px, 2.4cqw, 19px)')} className="whitespace-nowrap leading-tight font-black text-rose-700 tabular-nums">{isBalanceHidden ? '••••' : formatNumber(monthExpenses)}</strong>
                <span className="text-[10px] text-slate-600">{currencyLabel}</span>
              </div>
              <span className="mt-0.5 block text-[10px] text-slate-500">{currentMonthLabel}</span>
            </div>
          </div>
          <div className="flex mt-1 items-center @min-[490px]:md:pointer-fine:mt-0 @min-[490px]:md:pointer-fine:w-[30%] @min-[490px]:md:pointer-fine:shrink-0 @min-[490px]:md:pointer-fine:border-s @min-[490px]:md:pointer-fine:border-slate-200 @min-[490px]:md:pointer-fine:ps-3">
            <div className="flex max-w-full h-6 items-end gap-[3px]" aria-label={isAr ? 'المصروفات في آخر 7 أيام' : 'Expenses during the last 7 days'}>
              {spendingSparklines.weekly.map((amount,i)=><span key={i} className="w-2.5 rounded-t-full bg-rose-400" style={{height: (isBalanceHidden ? 3 : amount > 0 ? 5 + 18 * amount / monthBarsMax : 3) + 'px'}} />)}
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}
