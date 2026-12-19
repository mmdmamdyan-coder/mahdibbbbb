import { useMemo, useState } from 'react';
import {
  formatFaNumber,
  GREGORIAN_MONTHS_FA,
  gregorianToJalali,
  JALALI_MONTHS,
  jalaliMonthLength,
  jalaliToGregorian,
  PERSIAN_WEEKDAYS,
} from '../../utils/persian';

export function DateAgeCalculatorTool() {
  const today = useMemo(() => {
    const d = new Date();
    const j = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return { d, j };
  }, []);

  const [mode, setMode] = useState<'j2g' | 'g2j'>('j2g');
  const [jy, setJy] = useState(String(today.j.jy - 25));
  const [jm, setJm] = useState(String(today.j.jm));
  const [jd, setJd] = useState(String(today.j.jd));

  const [gy, setGy] = useState(String(today.d.getFullYear() - 25));
  const [gm, setGm] = useState(String(today.d.getMonth() + 1));
  const [gd, setGd] = useState(String(today.d.getDate()));

  const result = useMemo(() => {
    try {
      let targetDate: Date;
      let jDate: { jy: number; jm: number; jd: number };
      let gDate: { gy: number; gm: number; gd: number };

      if (mode === 'j2g') {
        const y = Number(jy);
        const m = Number(jm);
        const d = Number(jd);
        if (!Number.isInteger(y) || y < 1200 || y > 1550 || m < 1 || m > 12) return null;
        const maxD = jalaliMonthLength(y, m);
        if (d < 1 || d > maxD) return { error: `در ماه ${JALALI_MONTHS[m - 1]} سال ${formatFaNumber(y)} حداکثر ${formatFaNumber(maxD)} روز وجود دارد.` };
        jDate = { jy: y, jm: m, jd: d };
        gDate = jalaliToGregorian(y, m, d);
        targetDate = new Date(gDate.gy, gDate.gm - 1, gDate.gd);
      } else {
        const y = Number(gy);
        const m = Number(gm);
        const d = Number(gd);
        if (!Number.isInteger(y) || y < 1820 || y > 2170 || m < 1 || m > 12 || d < 1 || d > 31) return null;
        const check = new Date(y, m - 1, d);
        if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== d) {
          return { error: 'تاریخ میلادی واردشده معتبر نیست.' };
        }
        gDate = { gy: y, gm: m, gd: d };
        jDate = gregorianToJalali(y, m, d);
        targetDate = check;
      }

      const weekday = PERSIAN_WEEKDAYS[targetDate.getDay()];
      const now = new Date(today.d.getFullYear(), today.d.getMonth(), today.d.getDate());
      const diffMs = now.getTime() - targetDate.getTime();
      const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      let ageYears = 0;
      let ageMonths = 0;
      let ageDays = 0;
      let daysToNextBirthday = 0;

      if (totalDays >= 0) {
        ageYears = today.j.jy - jDate.jy;
        ageMonths = today.j.jm - jDate.jm;
        ageDays = today.j.jd - jDate.jd;

        if (ageDays < 0) {
          ageMonths -= 1;
          const prevM = today.j.jm === 1 ? 12 : today.j.jm - 1;
          const prevY = today.j.jm === 1 ? today.j.jy - 1 : today.j.jy;
          ageDays += jalaliMonthLength(prevY, prevM);
        }
        if (ageMonths < 0) {
          ageYears -= 1;
          ageMonths += 12;
        }

        let nextBdayYear = today.j.jy;
        let nextDay = Math.min(jDate.jd, jalaliMonthLength(nextBdayYear, jDate.jm));
        let nextG = jalaliToGregorian(nextBdayYear, jDate.jm, nextDay);
        let nextDate = new Date(nextG.gy, nextG.gm - 1, nextG.gd);
        if (nextDate < now) {
          nextBdayYear += 1;
          nextDay = Math.min(jDate.jd, jalaliMonthLength(nextBdayYear, jDate.jm));
          nextG = jalaliToGregorian(nextBdayYear, jDate.jm, nextDay);
          nextDate = new Date(nextG.gy, nextG.gm - 1, nextG.gd);
        }
        daysToNextBirthday = Math.round((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      }

      return { jDate, gDate, weekday, totalDays, ageYears, ageMonths, ageDays, daysToNextBirthday };
    } catch {
      return { error: 'تبدیل تاریخ با خطا مواجه شد.' };
    }
  }, [mode, jy, jm, jd, gy, gm, gd, today]);

  return (
    <div className="space-y-6">
      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 sm:w-fit dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setMode('j2g')}
          className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'j2g'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          شمسی به میلادی و محاسبه سن
        </button>
        <button
          type="button"
          onClick={() => setMode('g2j')}
          className={`rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            mode === 'g2j'
              ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          میلادی به شمسی و محاسبه سن
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50">
        {mode === 'j2g' ? (
          <>
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">سال شمسی</span>
              <input
                type="number"
                dir="ltr"
                value={jy}
                onChange={(e) => setJy(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">ماه</span>
              <select
                value={jm}
                onChange={(e) => setJm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {JALALI_MONTHS.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {formatFaNumber(i + 1)} - {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">روز</span>
              <input
                type="number"
                dir="ltr"
                min={1}
                max={31}
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
          </>
        ) : (
          <>
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">سال میلادی</span>
              <input
                type="number"
                dir="ltr"
                value={gy}
                onChange={(e) => setGy(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">ماه</span>
              <select
                value={gm}
                onChange={(e) => setGm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {GREGORIAN_MONTHS_FA.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {i + 1} - {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">روز</span>
              <input
                type="number"
                dir="ltr"
                min={1}
                max={31}
                value={gd}
                onChange={(e) => setGd(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
          </>
        )}
      </div>

      {result && 'error' in result ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {result.error}
        </div>
      ) : result ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">تاریخ شمسی</p>
            <p className="mt-2 text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {result.weekday}، {formatFaNumber(result.jDate.jd)} {JALALI_MONTHS[result.jDate.jm - 1]}{' '}
              {formatFaNumber(result.jDate.jy)}
            </p>
            <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
              {result.jDate.jy}/{String(result.jDate.jm).padStart(2, '0')}/{String(result.jDate.jd).padStart(2, '0')}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">تاریخ میلادی</p>
            <p className="mt-2 text-lg font-bold text-blue-700 tabular-nums dark:text-blue-400">
              {result.gDate.gd} {GREGORIAN_MONTHS_FA[result.gDate.gm - 1]} {result.gDate.gy}
            </p>
            <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400" dir="ltr">
              {result.gDate.gy}-{String(result.gDate.gm).padStart(2, '0')}-{String(result.gDate.gd).padStart(2, '0')}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {result.totalDays >= 0 ? 'سن دقیق (تا امروز)' : 'فاصله تا این تاریخ'}
            </p>
            {result.totalDays >= 0 ? (
              <>
                <p className="mt-2 text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {formatFaNumber(result.ageYears)} سال و {formatFaNumber(result.ageMonths)} ماه و{' '}
                  {formatFaNumber(result.ageDays)} روز
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  مجموع {formatFaNumber(result.totalDays)} روز · {formatFaNumber(result.daysToNextBirthday)} روز تا سالگرد بعدی
                </p>
              </>
            ) : (
              <p className="mt-2 text-lg font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatFaNumber(Math.abs(result.totalDays))} روز باقی مانده است
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
