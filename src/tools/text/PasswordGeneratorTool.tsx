import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { formatFaNumber } from '../../utils/persian';

function generateOne(
  length: number,
  useUpper: boolean,
  useLower: boolean,
  useDigits: boolean,
  useSymbols: boolean
): string {
  let pool = '';
  if (useUpper) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  if (useLower) pool += 'abcdefghijkmnopqrstuvwxyz';
  if (useDigits) pool += '23456789';
  if (useSymbols) pool += '!@#$%^&*()-_=+[]{}';
  if (!pool) pool = 'abcdefghijkmnopqrstuvwxyz23456789';

  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (x) => pool[x % pool.length]).join('');
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(16);
  const [count, setCount] = useState(4);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [passwords, setPasswords] = useState<string[]>([]);

  const regenerate = useCallback(() => {
    const list: string[] = [];
    for (let i = 0; i < count; i++) {
      list.push(generateOne(length, useUpper, useLower, useDigits, useSymbols));
    }
    setPasswords(list);
  }, [length, count, useUpper, useLower, useDigits, useSymbols]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const poolScore =
    (useUpper ? 1 : 0) + (useLower ? 1 : 0) + (useDigits ? 1 : 0) + (useSymbols ? 1 : 0);
  const strength =
    length >= 16 && poolScore >= 3
      ? { label: 'بسیار قوی', color: 'text-teal-700 dark:text-teal-400' }
      : length >= 12 && poolScore >= 2
        ? { label: 'قوی', color: 'text-blue-700 dark:text-blue-400' }
        : length >= 8
          ? { label: 'متوسط', color: 'text-amber-700 dark:text-amber-400' }
          : { label: 'ضعیف', color: 'text-red-700 dark:text-red-400' };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
        <label className="space-y-2 text-sm">
          <span className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300">
            <span>طول رمز عبور</span>
            <span className="tabular-nums font-bold">{formatFaNumber(length)} کاراکتر</span>
          </span>
          <input
            type="range"
            min={6}
            max={40}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300">
            <span>تعداد پیشنهادها</span>
            <span className="tabular-nums font-bold">{formatFaNumber(count)} عدد</span>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
        </label>

        <div className="flex flex-wrap gap-5 sm:col-span-2">
          {[
            { label: 'حروف بزرگ (A-Z)', checked: useUpper, set: setUseUpper },
            { label: 'حروف کوچک (a-z)', checked: useLower, set: setUseLower },
            { label: 'اعداد (0-9)', checked: useDigits, set: setUseDigits },
            { label: 'نمادها (!@#$)', checked: useSymbols, set: setUseSymbols },
          ].map((opt) => (
            <label key={opt.label} className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer dark:text-slate-300">
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="h-4 w-4 rounded accent-blue-700"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          میزان استحکام: <span className={`font-semibold ${strength.color}`}>{strength.label}</span>
        </p>
        <button
          type="button"
          onClick={regenerate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
        >
          <RefreshCw className="h-4 w-4" />
          <span>تولید رمز جدید</span>
        </button>
      </div>

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {passwords.map((pwd, idx) => (
          <div key={`${pwd}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-3">
            <code className="min-w-0 flex-1 truncate font-mono text-sm text-slate-900 dark:text-slate-100" dir="ltr">
              {pwd}
            </code>
            <CopyButton text={pwd} label="کپی" />
          </div>
        ))}
      </div>
    </div>
  );
}
