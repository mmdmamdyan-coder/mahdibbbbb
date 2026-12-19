import { useState } from 'react';
import { ArrowLeftRight, Loader2, Send } from 'lucide-react';
import { CopyButton } from '../../components/CopyButton';
import { formatFaNumber } from '../../utils/persian';

export type AiToolKind = 'summarize' | 'rewrite' | 'translate' | 'assistant';

interface AiWorkspaceToolProps {
  kind: AiToolKind;
}

const LANGUAGES = ['تشخیص خودکار', 'فارسی', 'انگلیسی', 'آلمانی', 'فرانسوی', 'عربی', 'ترکی استانبولی', 'اسپانیایی'];
const TARGET_LANGUAGES = LANGUAGES.filter((l) => l !== 'تشخیص خودکار');

export function AiWorkspaceTool({ kind }: AiWorkspaceToolProps) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tool-specific options
  const [style, setStyle] = useState('bullets');
  const [tone, setTone] = useState(kind === 'translate' ? 'natural' : 'proofread');
  const [sourceLang, setSourceLang] = useState('تشخیص خودکار');
  const [targetLang, setTargetLang] = useState('انگلیسی');
  const [template, setTemplate] = useState('email');

  const placeholders: Record<AiToolKind, string> = {
    summarize: 'متن مقاله، گزارش یا یادداشت طولانی خود را اینجا بچسبانید تا خلاصه شود...',
    rewrite: 'متن فارسی خود را اینجا وارد کنید تا ویرایش، غلط‌گیری یا بازنویسی شود...',
    translate: 'متن مورد نظر برای ترجمه را اینجا بنویسید...',
    assistant:
      template === 'email'
        ? 'مثال: یک ایمیل محترمانه به مدیر پروژه برای درخواست تمدید مهلت تحویل گزارش تا سه‌شنبه...'
        : template === 'reply'
          ? 'پیام دریافتی یا موقعیت را توضیح دهید تا یک پاسخ حرفه‌ای آماده شود...'
          : template === 'headlines'
            ? 'موضوع مقاله یا محصول خود را بنویسید...'
            : template === 'explain'
              ? 'مفهومی که می‌خواهید ساده توضیح داده شود را بنویسید...'
              : template === 'tasks'
                ? 'متن صورتجلسه یا گفتگو را بچسبانید تا وظایف استخراج شوند...'
                : 'سؤال یا درخواست خود را بنویسید...',
  };

  const buttonLabels: Record<AiToolKind, string> = {
    summarize: 'خلاصه‌سازی متن',
    rewrite: 'ویرایش و بازنویسی',
    translate: 'ترجمه هوشمند',
    assistant: 'تولید پاسخ',
  };

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setError('لطفاً ابتدا متن ورودی را وارد کنید.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult('');

    try {
      const response = await fetch('https://hidden-fog-e979.mahdibarati545-66d.workers.dev/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: kind,
          text: trimmed,
          options:
            kind === 'summarize'
              ? { style }
              : kind === 'rewrite'
                ? { tone }
                : kind === 'translate'
                  ? { sourceLang, targetLang, tone }
                  : { template },
        }),
      });

      const data = (await response.json()) as { result?: string; error?: string };
      if (!response.ok || !data.result) {
        throw new Error(data.error || 'خطا در دریافت پاسخ از سرویس هوش مصنوعی.');
      }

      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    if (sourceLang === 'تشخیص خودکار') {
      setSourceLang(targetLang);
      setTargetLang('فارسی');
    } else {
      const prevSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prevSource);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        {kind === 'summarize' && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">سبک خلاصه‌سازی:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'bullets', label: 'نکات کلیدی' },
                { id: 'short', label: 'یک پاراگراف کوتاه' },
                { id: 'executive', label: 'خلاصه اجرایی' },
                { id: 'simple', label: 'زبان ساده' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStyle(opt.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    style === opt.id
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {kind === 'rewrite' && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">نوع ویرایش یا لحن:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'proofread', label: 'غلط‌گیری و نگارش' },
                { id: 'formal', label: 'رسمی و اداری' },
                { id: 'casual', label: 'صمیمی و روان' },
                { id: 'marketing', label: 'حرفه‌ای و بازاریابی' },
                { id: 'concise', label: 'کوتاه‌تر و شفاف‌تر' },
                { id: 'expand', label: 'کامل‌تر و مفصل‌تر' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTone(opt.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    tone === opt.id
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {kind === 'translate' && (
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr_1fr]">
            <label className="space-y-1 text-xs">
              <span className="block font-medium text-slate-600 dark:text-slate-400">زبان مبدا</span>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={swapLanguages}
              aria-label="جابه‌جایی زبان"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <label className="space-y-1 text-xs">
              <span className="block font-medium text-slate-600 dark:text-slate-400">زبان مقصد</span>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {TARGET_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="block font-medium text-slate-600 dark:text-slate-400">لحن ترجمه</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="natural">طبیعی و روان</option>
                <option value="formal">رسمی و تخصصی</option>
                <option value="simple">ساده و روزمره</option>
              </select>
            </label>
          </div>
        )}

        {kind === 'assistant' && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">قالب کار:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'email', label: 'نگارش ایمیل اداری' },
                { id: 'reply', label: 'پاسخ حرفه‌ای به پیام' },
                { id: 'headlines', label: 'پیشنهاد تیتر و عنوان' },
                { id: 'explain', label: 'توضیح ساده مفهوم' },
                { id: 'tasks', label: 'استخراج وظایف جلسه' },
                { id: 'free', label: 'درخواست آزاد' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTemplate(opt.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    template === opt.id
                      ? 'border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input / Output Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">متن ورودی</span>
            <span className="tabular-nums">{formatFaNumber(input.length)} کاراکتر</span>
          </div>
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholders[kind]}
            className="w-full flex-1 rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setInput('');
                setResult('');
                setError(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              پاک کردن
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span>{loading ? 'در حال پردازش...' : buttonLabels[kind]}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">نتیجه</span>
            <CopyButton text={result} label="کپی نتیجه" />
          </div>
          <div
            className="min-h-[268px] flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-900 whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
            dir="auto"
          >
            {loading ? (
              <div className="space-y-3 py-2" aria-busy="true">
                <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-3/5 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ) : result ? (
              result
            ) : (
              <p className="text-slate-400 dark:text-slate-500">
                پاسخ پس از ارسال درخواست در این قسمت نمایش داده می‌شود.
              </p>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
