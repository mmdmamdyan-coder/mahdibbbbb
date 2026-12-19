import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { formatFaNumber } from '../../utils/persian';

const STOP_WORDS = new Set([
  'و', 'در', 'به', 'از', 'که', 'این', 'آن', 'را', 'با', 'برای', 'است', 'هست', 'بود',
  'شد', 'می', 'یک', 'یا', 'تا', 'بر', 'اگر', 'هم', 'اما', 'چون', 'پس', 'هر', 'نیز',
  'خود', 'او', 'ما', 'شما', 'آنها', 'آن‌ها', 'من', 'تو', 'the', 'and', 'of', 'to', 'in', 'a', 'is',
]);

export function TextAnalyzerTool() {
  const [text, setText] = useState(
    'ابزارخانه یک جعبه‌ابزار هوشمند فارسی است که به شما کمک می‌کند کارهای روزمره خود را به‌سرعت و بدون نیاز به نصب هیچ برنامه‌ای داخل مرورگر انجام دهید.'
  );

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s+/g, '').length;
    const wordsArray = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordsArray.length;
    const sentences = trimmed
      ? trimmed.split(/[.!؟?؛]+/).map((s) => s.trim()).filter(Boolean).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).length
      : 0;
    const lines = text ? text.split('\n').length : 0;

    const readMinutes = Math.max(0, Math.ceil(wordCount / 180));
    const speakMinutes = Math.max(0, Math.ceil(wordCount / 120));

    const freq = new Map<string, number>();
    for (const w of wordsArray) {
      const cleaned = w
        .replace(/[.,،؛:!؟?()«»"'\[\]{}]/g, '')
        .toLowerCase()
        .trim();
      if (cleaned.length < 2 || STOP_WORDS.has(cleaned)) continue;
      freq.set(cleaned, (freq.get(cleaned) ?? 0) + 1);
    }

    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      charsWithSpaces,
      charsNoSpaces,
      wordCount,
      sentences,
      paragraphs,
      lines,
      readMinutes,
      speakMinutes,
      topWords,
    };
  }, [text]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'کلمه', value: formatFaNumber(stats.wordCount) },
          { label: 'کاراکتر (با فاصله)', value: formatFaNumber(stats.charsWithSpaces) },
          { label: 'کاراکتر (بی‌فاصله)', value: formatFaNumber(stats.charsNoSpaces) },
          { label: 'جمله', value: formatFaNumber(stats.sentences) },
          { label: 'پاراگراف', value: formatFaNumber(stats.paragraphs) },
          { label: 'زمان مطالعه', value: stats.wordCount > 0 ? `${formatFaNumber(stats.readMinutes)} دقیقه` : '۰ دقیقه' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="analyzer-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            متن خود را بنویسید یا اینجا بچسبانید
          </label>
          <div className="flex items-center gap-2">
            <CopyButton text={text} />
            <button
              type="button"
              onClick={() => setText('')}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              پاک کردن
            </button>
          </div>
        </div>
        <textarea
          id="analyzer-input"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="شروع به تایپ کنید..."
          className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {formatFaNumber(stats.lines)} خط · زمان تقریبی خواندن با صدای بلند: {formatFaNumber(stats.speakMinutes)} دقیقه
        </p>
      </div>

      {stats.topWords.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
            پرتکرارترین کلمات کلیدی
          </div>
          <div className="grid grid-cols-2 divide-y divide-slate-100 sm:grid-cols-4 dark:divide-slate-800">
            {stats.topWords.map(([word, count]) => (
              <div key={word} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="truncate font-medium text-slate-800 dark:text-slate-200">{word}</span>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {formatFaNumber(count)} بار
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
