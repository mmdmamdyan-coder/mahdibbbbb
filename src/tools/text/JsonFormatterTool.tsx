import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';

type Mode = 'json' | 'base64' | 'url';

function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

function decodeBase64Utf8(str: string): string {
  const binary = atob(str.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function JsonFormatterTool() {
  const [mode, setMode] = useState<Mode>('json');
  const [input, setInput] = useState('{"name":"ابزارخانه","version":1,"offline":true}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const runAction = (action: 'format' | 'minify' | 'encode' | 'decode') => {
    setError(null);
    try {
      if (mode === 'json') {
        const parsed = JSON.parse(input);
        setOutput(action === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2));
      } else if (mode === 'base64') {
        setOutput(action === 'encode' ? encodeBase64Utf8(input) : decodeBase64Utf8(input));
      } else {
        setOutput(action === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input));
      }
    } catch (err) {
      setOutput('');
      if (mode === 'json') {
        setError(`ساختار JSON معتبر نیست: ${err instanceof Error ? err.message : ''}`);
      } else if (mode === 'base64') {
        setError('رشته Base64 واردشده معتبر نیست.');
      } else {
        setError('رشته URL واردشده قابل رمزگشایی نیست.');
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 sm:w-fit dark:bg-slate-800/80">
        {[
          { id: 'json' as const, label: 'JSON مرتب‌ساز و اعتبارسنجی' },
          { id: 'base64' as const, label: 'Base64 (پشتیبانی فارسی)' },
          { id: 'url' as const, label: 'URL Encode / Decode' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setMode(t.id);
              setError(null);
              setOutput('');
              if (t.id === 'json') setInput('{"name":"ابزارخانه","version":1,"offline":true}');
              else if (t.id === 'base64') setInput('سلام دنیا — ابزارخانه');
              else setInput('https://example.com/جستجو?q=ابزار فارسی');
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
              mode === t.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">ورودی</span>
          <textarea
            rows={10}
            dir="ltr"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-xs leading-6 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">خروجی</span>
            <CopyButton text={output} />
          </div>
          <textarea
            rows={10}
            dir="ltr"
            readOnly
            value={output}
            placeholder="نتیجه اینجا نمایش داده می‌شود..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-6 text-slate-900 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {mode === 'json' ? (
          <>
            <button
              type="button"
              onClick={() => runAction('format')}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              مرتب‌سازی (Format)
            </button>
            <button
              type="button"
              onClick={() => runAction('minify')}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              فشرده‌سازی (Minify)
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => runAction('encode')}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              کدگذاری (Encode)
            </button>
            <button
              type="button"
              onClick={() => runAction('decode')}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              رمزگشایی (Decode)
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
