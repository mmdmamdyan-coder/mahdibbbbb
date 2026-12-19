import { useState } from 'react';
import { formatFaNumber, parseLocalizedNumber } from '../../utils/persian';

type Mode = 'of' | 'ratio' | 'change' | 'discount';

export function PercentageCalculatorTool() {
  const [mode, setMode] = useState<Mode>('discount');
  const [a, setA] = useState('1500000');
  const [b, setB] = useState('25');
  const [tax, setTax] = useState('10');

  const nA = parseLocalizedNumber(a);
  const nB = parseLocalizedNumber(b);
  const nTax = parseLocalizedNumber(tax);

  const modes: { id: Mode; label: string }[] = [
    { id: 'discount', label: 'تخفیف و مالیات' },
    { id: 'of', label: 'درصد از عدد' },
    { id: 'ratio', label: 'نسبت درصدی' },
    { id: 'change', label: 'تغییر درصدی' },
  ];

  const renderResult = () => {
    if (!Number.isFinite(nA) || !Number.isFinite(nB)) {
      return <p className="text-sm text-slate-500">مقادیر عددی معتبر وارد کنید.</p>;
    }

    if (mode === 'discount') {
      const discountAmt = nA * (nB / 100);
      const afterDiscount = nA - discountAmt;
      const taxRate = Number.isFinite(nTax) ? nTax : 0;
      const taxAmt = afterDiscount * (taxRate / 100);
      const finalPrice = afterDiscount + taxAmt;
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">مبلغ تخفیف</p>
            <p className="mt-2 text-2xl font-bold text-teal-700 tabular-nums dark:text-teal-400">
              {formatFaNumber(discountAmt)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">مبلغ مالیات ({formatFaNumber(taxRate)}٪)</p>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {formatFaNumber(taxAmt)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">قیمت نهایی قابل پرداخت</p>
            <p className="mt-2 text-2xl font-bold text-blue-700 tabular-nums dark:text-blue-400">
              {formatFaNumber(finalPrice)}
            </p>
          </div>
        </div>
      );
    }

    if (mode === 'of') {
      const value = (nA * nB) / 100;
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {formatFaNumber(nB)} درصد از {formatFaNumber(nA)} برابر است با:
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-700 tabular-nums dark:text-blue-400">
            {formatFaNumber(value, 4)}
          </p>
        </div>
      );
    }

    if (mode === 'ratio') {
      if (nB === 0) return <p className="text-sm text-red-600">مقدار کل نمی‌تواند صفر باشد.</p>;
      const percent = (nA / nB) * 100;
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            عدد {formatFaNumber(nA)} چند درصد از {formatFaNumber(nB)} است؟
          </p>
          <p className="mt-2 text-3xl font-bold text-blue-700 tabular-nums dark:text-blue-400">
            {formatFaNumber(percent, 2)}٪
          </p>
        </div>
      );
    }

    if (nA === 0) return <p className="text-sm text-red-600">مقدار اولیه نمی‌تواند صفر باشد.</p>;
    const diff = nB - nA;
    const pct = (diff / nA) * 100;
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          تغییر از {formatFaNumber(nA)} به {formatFaNumber(nB)}:
        </p>
        <p className="mt-2 text-3xl font-bold text-blue-700 tabular-nums dark:text-blue-400">
          {pct > 0 ? `+${formatFaNumber(pct, 2)}٪ افزایش` : pct < 0 ? `${formatFaNumber(pct, 2)}٪ کاهش` : '۰٪ (بدون تغییر)'}
        </p>
        <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
          اختلاف عددی: {formatFaNumber(diff, 2)}
        </p>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMode(m.id);
              if (m.id === 'discount') {
                setA('1500000');
                setB('25');
              } else if (m.id === 'of') {
                setA('2400000');
                setB('15');
              } else if (m.id === 'ratio') {
                setA('45');
                setB('180');
              } else {
                setA('120');
                setB('150');
              }
            }}
            className={`flex-1 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === m.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50">
        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">
            {mode === 'discount'
              ? 'قیمت اصلی'
              : mode === 'of'
                ? 'عدد کل'
                : mode === 'ratio'
                  ? 'مقدار جزء'
                  : 'مقدار اولیه'}
          </span>
          <input
            type="text"
            dir="ltr"
            value={a}
            onChange={(e) => setA(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">
            {mode === 'discount'
              ? 'درصد تخفیف (٪)'
              : mode === 'of'
                ? 'درصد (٪)'
                : mode === 'ratio'
                  ? 'مقدار کل'
                  : 'مقدار جدید'}
          </span>
          <input
            type="text"
            dir="ltr"
            value={b}
            onChange={(e) => setB(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        {mode === 'discount' && (
          <label className="space-y-1.5 text-sm">
            <span className="block font-medium text-slate-700 dark:text-slate-300">مالیات بر ارزش افزوده (٪)</span>
            <input
              type="text"
              dir="ltr"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>
        )}
      </div>

      {renderResult()}
    </div>
  );
}
