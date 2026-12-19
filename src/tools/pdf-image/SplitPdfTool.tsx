import { useState } from 'react';
import { degrees, PDFDocument } from 'pdf-lib';
import { Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, formatFaNumber, toEnglishDigits } from '../../utils/persian';

function parsePageRanges(input: string, maxPages: number): number[] {
  const normalized = toEnglishDigits(input).replaceAll('،', ',').trim();
  if (!normalized) return [];
  const result = new Set<number>();

  for (const part of normalized.split(',')) {
    const token = part.trim();
    if (!token) continue;
    if (token.includes('-')) {
      const [startStr, endStr] = token.split('-');
      const start = Number(startStr.trim());
      const end = Number(endStr.trim());
      if (!Number.isInteger(start) || !Number.isInteger(end)) {
        throw new Error(`بازه نامعتبر: ${token}`);
      }
      const lo = Math.max(1, Math.min(start, end));
      const hi = Math.min(maxPages, Math.max(start, end));
      for (let i = lo; i <= hi; i++) result.add(i - 1);
    } else {
      const pageNum = Number(token);
      if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > maxPages) {
        throw new Error(`شماره صفحه خارج از محدوده است: ${pageNum}`);
      }
      result.add(pageNum - 1);
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeText, setRangeText] = useState('');
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    const pdf = files[0];
    if (!pdf) return;
    try {
      const buf = await pdf.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(pdf);
      setPageCount(count);
      setRangeText(`1-${Math.min(count, 3)}`);
    } catch {
      setError('باز کردن فایل PDF ناموفق بود. ممکن است فایل رمزگذاری‌شده باشد.');
    }
  };

  const extractPages = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const indices = parsePageRanges(rangeText, pageCount);
      if (indices.length === 0) {
        throw new Error('حداقل یک صفحه معتبر وارد کنید (مثلاً: 1-3, 5).');
      }

      const buf = await file.arrayBuffer();
      const src = await PDFDocument.load(buf);
      const dest = await PDFDocument.create();
      const copied = await dest.copyPages(src, indices);
      copied.forEach((p) => {
        if (rotateDeg !== 0) {
          const current = p.getRotation().angle;
          p.setRotation(degrees((current + rotateDeg) % 360));
        }
        dest.addPage(p);
      });

      const outBytes = await dest.save();
      downloadBlob(
        new Blob([outBytes.slice().buffer], { type: 'application/pdf' }),
        `extracted-${file.name}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'استخراج صفحات با خطا مواجه شد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={handleFiles}
          title="فایل PDF را برای جداسازی یا چرخش صفحات انتخاب کنید"
          subtitle="مثال: استخراج صفحات ۱ تا ۳ و صفحه ۵ در یک فایل جدید"
          buttonLabel="انتخاب فایل PDF"
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100" dir="ltr">
                {file.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {formatFaNumber(pageCount)} صفحه · {formatBytes(file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPageCount(0);
                setError(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              تغییر فایل
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">
                صفحات مورد نظر (مثلاً 1-3, 5)
              </span>
              <input
                type="text"
                dir="ltr"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="1-3, 5"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                شماره صفحات بین ۱ تا {formatFaNumber(pageCount)} مجاز است.
              </span>
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">چرخش صفحات استخراج‌شده</span>
              <select
                value={rotateDeg}
                onChange={(e) => setRotateDeg(Number(e.target.value) as 0 | 90 | 180 | 270)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value={0}>بدون چرخش</option>
                <option value={90}>۹۰ درجه ساعتگرد</option>
                <option value={180}>۱۸۰ درجه</option>
                <option value={270}>۲۷۰ درجه ساعتگرد</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={extractPages}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span>استخراج و دانلود PDF</span>
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
