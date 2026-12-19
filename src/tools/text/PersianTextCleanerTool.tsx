import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { formatFaNumber, normalizePersianText } from '../../utils/persian';

export function PersianTextCleanerTool() {
  const [input, setInput] = useState(
    'اين يك متن نمونه است كه مي خواهد استاندارد شود . كتاب ها و مقاله هاي فارسي با ارقام 123 و   فاصله هاي اضافه !'
  );
  const [fixArabicChars, setFixArabicChars] = useState(true);
  const [fixZwnj, setFixZwnj] = useState(true);
  const [convertDigits, setConvertDigits] = useState<'keep' | 'fa' | 'en'>('fa');
  const [fixPunctuationSpacing, setFixPunctuationSpacing] = useState(true);
  const [removeExtraSpaces, setRemoveExtraSpaces] = useState(true);
  const [removeEmptyLines, setRemoveEmptyLines] = useState(false);
  const [stripHtml, setStripHtml] = useState(false);
  const [deduplicateLines, setDeduplicateLines] = useState(false);
  const [sortLines, setSortLines] = useState(false);

  const output = useMemo(
    () =>
      normalizePersianText(input, {
        fixArabicChars,
        fixZwnj,
        convertDigits,
        fixPunctuationSpacing,
        removeExtraSpaces,
        removeEmptyLines,
        stripHtml,
        deduplicateLines,
        sortLines,
      }),
    [
      input,
      fixArabicChars,
      fixZwnj,
      convertDigits,
      fixPunctuationSpacing,
      removeExtraSpaces,
      removeEmptyLines,
      stripHtml,
      deduplicateLines,
      sortLines,
    ]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50">
        {[
          { label: 'اصلاح حروف عربی (ي/ك به ی/ک)', checked: fixArabicChars, set: setFixArabicChars },
          { label: 'اصلاح نیم‌فاصله (می‌، ها، تر، ترین)', checked: fixZwnj, set: setFixZwnj },
          { label: 'تنظیم فاصله علائم نگارشی', checked: fixPunctuationSpacing, set: setFixPunctuationSpacing },
          { label: 'حذف فاصله‌های تکراری', checked: removeExtraSpaces, set: setRemoveExtraSpaces },
          { label: 'حذف خطوط خالی', checked: removeEmptyLines, set: setRemoveEmptyLines },
          { label: 'حذف تگ‌های HTML', checked: stripHtml, set: setStripHtml },
          { label: 'حذف خطوط تکراری', checked: deduplicateLines, set: setDeduplicateLines },
          { label: 'مرتب‌سازی الفبایی خطوط', checked: sortLines, set: setSortLines },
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

        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <span>ارقام:</span>
          <select
            value={convertDigits}
            onChange={(e) => setConvertDigits(e.target.value as 'keep' | 'fa' | 'en')}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="fa">تبدیل به فارسی (۱۲۳)</option>
            <option value="en">تبدیل به انگلیسی (123)</option>
            <option value="keep">بدون تغییر</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">متن ورودی</span>
            <span className="tabular-nums">{formatFaNumber(input.length)} کاراکتر</span>
          </div>
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              خروجی استاندارد ({formatFaNumber(output.length)} کاراکتر)
            </span>
            <CopyButton text={output} label="کپی خروجی" />
          </div>
          <textarea
            rows={10}
            readOnly
            value={output}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
}
