import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import {
  formatEnNumber,
  formatFaNumber,
  numberToPersianWords,
  parseLocalizedNumber,
  toEnglishDigits,
  toPersianDigits,
} from '../../utils/persian';

export function NumberToWordsTool() {
  const [rawInput, setRawInput] = useState('145250000');
  const [unitLabel, setUnitLabel] = useState<'none' | 'تومان' | 'ریال'>('تومان');

  const parsed = useMemo(() => parseLocalizedNumber(rawInput), [rawInput]);
  const words = useMemo(() => {
    const base = numberToPersianWords(rawInput);
    if (!base || base === 'عدد نامعتبر است' || base.includes('بزرگ‌تر')) return base;
    return unitLabel === 'none' ? base : `${base} ${unitLabel}`;
  }, [rawInput, unitLabel]);

  const tomanFromRial = Number.isFinite(parsed) ? parsed / 10 : NaN;
  const rialFromToman = Number.isFinite(parsed) ? parsed * 10 : NaN;

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="num-words-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            عدد یا مبلغ را وارد کنید (ارقام فارسی و انگلیسی هر دو پشتیبانی می‌شوند)
          </label>
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-0.5 text-xs dark:bg-slate-800">
            {(['none', 'تومان', 'ریال'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitLabel(u)}
                className={`rounded-md px-3 py-1.5 font-medium cursor-pointer ${
                  unitLabel === u
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {u === 'none' ? 'بدون واحد' : u}
              </button>
            ))}
          </div>
        </div>

        <input
          id="num-words-input"
          type="text"
          dir="ltr"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="مثلاً 145250000"
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-lg font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">نمایش به حروف فارسی</span>
          <CopyButton text={words} label="کپی حروف" />
        </div>
        <p className="text-xl font-bold leading-relaxed text-slate-900 dark:text-slate-100">
          {words || '—'}
        </p>
      </div>

      {Number.isFinite(parsed) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">ارقام فارسی با جداکننده</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatFaNumber(parsed, 4)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">ارقام انگلیسی با جداکننده</p>
            <p className="mt-1.5 text-base font-semibold font-mono text-slate-900 tabular-nums dark:text-slate-100" dir="ltr">
              {formatEnNumber(parsed, 4)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">اگر این عدد تومان باشد (معادل ریال)</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatFaNumber(rialFromToman, 0)} ریال
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">اگر این عدد ریال باشد (معادل تومان)</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {formatFaNumber(tomanFromRial, 1)} تومان
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setRawInput(toPersianDigits(rawInput))}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          تبدیل ورودی به ارقام فارسی
        </button>
        <button
          type="button"
          onClick={() => setRawInput(toEnglishDigits(rawInput))}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          تبدیل ورودی به ارقام انگلیسی
        </button>
      </div>
    </div>
  );
}
