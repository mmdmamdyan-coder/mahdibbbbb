import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  downloadBlob,
  formatFaNumber,
  numberToPersianWords,
  parseLocalizedNumber,
} from '../../utils/persian';

interface ScheduleRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export function LoanCalculatorTool() {
  const [amountInput, setAmountInput] = useState('500000000');
  const [rateInput, setRateInput] = useState('23');
  const [termInput, setTermInput] = useState('36');
  const [termUnit, setTermUnit] = useState<'months' | 'years'>('months');
  const [currency, setCurrency] = useState<'تومان' | 'ریال'>('تومان');
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  const calculation = useMemo(() => {
    const P = parseLocalizedNumber(amountInput);
    const annualRate = parseLocalizedNumber(rateInput);
    const rawTerm = parseLocalizedNumber(termInput);
    const n = termUnit === 'years' ? Math.round(rawTerm * 12) : Math.round(rawTerm);

    if (!Number.isFinite(P) || P <= 0 || !Number.isFinite(annualRate) || annualRate < 0 || !Number.isFinite(n) || n <= 0 || n > 600) {
      return null;
    }

    const r = annualRate / 100 / 12;
    const monthlyPayment =
      r === 0 ? P / n : (P * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
    const totalPayment = monthlyPayment * n;
    const totalInterest = totalPayment - P;

    const schedule: ScheduleRow[] = [];
    let balance = P;
    for (let m = 1; m <= n; m++) {
      const interest = balance * r;
      const principal = monthlyPayment - interest;
      balance = Math.max(0, balance - principal);
      schedule.push({
        month: m,
        payment: monthlyPayment,
        principal,
        interest,
        balance,
      });
    }

    return { principal: P, months: n, monthlyPayment, totalPayment, totalInterest, schedule };
  }, [amountInput, rateInput, termInput, termUnit]);

  const exportCsv = () => {
    if (!calculation) return;
    const header = `شماره قسط,مبلغ قسط (${currency}),اصل پول (${currency}),سود (${currency}),مانده (${currency})`;
    const rows = calculation.schedule.map(
      (r) =>
        `${r.month},${Math.round(r.payment)},${Math.round(r.principal)},${Math.round(r.interest)},${Math.round(r.balance)}`
    );
    const csv = '\uFEFF' + [header, ...rows].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'loan-schedule.csv');
  };

  const visibleRows = calculation
    ? showFullSchedule
      ? calculation.schedule
      : calculation.schedule.slice(0, 12)
    : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/50">
        <label className="space-y-1.5 text-sm sm:col-span-2 lg:col-span-2">
          <span className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300">
            <span>مبلغ وام ({currency})</span>
            <span className="flex items-center gap-1 rounded-md bg-slate-200/70 p-0.5 text-xs dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setCurrency('تومان')}
                className={`rounded px-2 py-0.5 cursor-pointer ${
                  currency === 'تومان'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                تومان
              </button>
              <button
                type="button"
                onClick={() => setCurrency('ریال')}
                className={`rounded px-2 py-0.5 cursor-pointer ${
                  currency === 'ریال'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                ریال
              </button>
            </span>
          </span>
          <input
            type="text"
            dir="ltr"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          {calculation && (
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {numberToPersianWords(Math.round(calculation.principal))} {currency}
            </span>
          )}
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">نرخ سود سالانه (٪)</span>
          <input
            type="text"
            dir="ltr"
            value={rateInput}
            onChange={(e) => setRateInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">مدت بازپرداخت</span>
          <div className="flex gap-2">
            <input
              type="text"
              dir="ltr"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <select
              value={termUnit}
              onChange={(e) => setTermUnit(e.target.value as 'months' | 'years')}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="months">ماه</option>
              <option value="years">سال</option>
            </select>
          </div>
        </label>
      </div>

      {calculation ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">مبلغ هر قسط ماهانه</p>
              <p className="mt-2 text-2xl font-bold text-blue-700 tabular-nums dark:text-blue-400">
                {formatFaNumber(Math.round(calculation.monthlyPayment))}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{currency}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">مجموع سود پرداختی</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatFaNumber(Math.round(calculation.totalInterest))}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {formatFaNumber((calculation.totalInterest / calculation.principal) * 100, 1)}٪ مبلغ وام
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">کل مبلغ بازپرداخت</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatFaNumber(Math.round(calculation.totalPayment))}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                طی {formatFaNumber(calculation.months)} قسط
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">جدول اقساط</h3>
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>دانلود اکسل (CSV)</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full text-right text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3">قسط</th>
                    <th className="px-4 py-3">مبلغ قسط</th>
                    <th className="px-4 py-3">سهم اصل پول</th>
                    <th className="px-4 py-3">سهم سود</th>
                    <th className="px-4 py-3">مانده بدهی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {visibleRows.map((row) => (
                    <tr key={row.month} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-medium text-slate-700 tabular-nums dark:text-slate-300">
                        {formatFaNumber(row.month)}
                      </td>
                      <td className="px-4 py-2.5 text-slate-900 tabular-nums dark:text-slate-100">
                        {formatFaNumber(Math.round(row.payment))}
                      </td>
                      <td className="px-4 py-2.5 text-teal-700 tabular-nums dark:text-teal-400">
                        {formatFaNumber(Math.round(row.principal))}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 tabular-nums dark:text-slate-400">
                        {formatFaNumber(Math.round(row.interest))}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700 tabular-nums dark:text-slate-300">
                        {formatFaNumber(Math.round(row.balance))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {calculation.schedule.length > 12 && (
              <button
                type="button"
                onClick={() => setShowFullSchedule((v) => !v)}
                className="text-sm font-medium text-blue-700 hover:underline cursor-pointer dark:text-blue-400"
              >
                {showFullSchedule
                  ? 'نمایش ۱۲ قسط اول'
                  : `نمایش تمام ${formatFaNumber(calculation.schedule.length)} قسط`}
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          لطفاً مقادیر عددی معتبر برای مبلغ، نرخ سود و مدت بازپرداخت وارد کنید (حداکثر ۶۰۰ ماه).
        </div>
      )}
    </div>
  );
}
