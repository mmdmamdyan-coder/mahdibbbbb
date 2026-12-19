import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, formatFaNumber } from '../../utils/persian';

interface OutputStats {
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [origSize, setOrigSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  const [format, setFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(80);
  const [maxWidth, setMaxWidth] = useState(0);
  const [keepAspect, setKeepAspect] = useState(true);
  const [maxHeight, setMaxHeight] = useState(0);

  const [output, setOutput] = useState<OutputStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prevOutUrlRef = useRef<string | null>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) {
      setError('لطفاً یک فایل تصویری معتبر انتخاب کنید.');
      return;
    }
    try {
      const bitmap = await createImageBitmap(f);
      if (origUrl) URL.revokeObjectURL(origUrl);
      const nextUrl = URL.createObjectURL(f);
      setFile(f);
      setOrigUrl(nextUrl);
      setOrigSize({ w: bitmap.width, h: bitmap.height });
      setMaxWidth(bitmap.width);
      setMaxHeight(bitmap.height);
      bitmap.close();
    } catch {
      setError('خواندن تصویر ممکن نشد.');
    }
  };

  useEffect(() => {
    if (!file || origSize.w === 0) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const bitmap = await createImageBitmap(file);
        let targetW = maxWidth > 0 ? Math.min(maxWidth, origSize.w * 2) : origSize.w;
        let targetH = maxHeight > 0 ? Math.min(maxHeight, origSize.h * 2) : origSize.h;

        if (keepAspect) {
          const ratio = origSize.w / origSize.h;
          targetH = Math.max(1, Math.round(targetW / ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(targetW));
        canvas.height = Math.max(1, Math.round(targetH));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(resolve, format, format === 'image/png' ? undefined : quality / 100);
        });
        if (!blob || cancelled) return;

        if (prevOutUrlRef.current) URL.revokeObjectURL(prevOutUrlRef.current);
        const url = URL.createObjectURL(blob);
        prevOutUrlRef.current = url;
        setOutput({ blob, url, width: canvas.width, height: canvas.height });
      } catch {
        if (!cancelled) setError('پردازش تصویر با خطا مواجه شد.');
      }
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [file, origSize, format, quality, maxWidth, maxHeight, keepAspect]);

  useEffect(() => {
    return () => {
      if (prevOutUrlRef.current) URL.revokeObjectURL(prevOutUrlRef.current);
    };
  }, []);

  const handleDownload = () => {
    if (!output || !file) return;
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    const base = file.name.replace(/\.[^.]+$/, '');
    downloadBlob(output.blob, `${base}-optimized.${ext}`);
  };

  const reset = () => {
    if (origUrl) URL.revokeObjectURL(origUrl);
    if (prevOutUrlRef.current) URL.revokeObjectURL(prevOutUrlRef.current);
    prevOutUrlRef.current = null;
    setFile(null);
    setOrigUrl(null);
    setOutput(null);
    setError(null);
  };

  const savingPercent =
    file && output ? Math.round(((file.size - output.blob.size) / file.size) * 100) : 0;

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="image/*"
          onFiles={handleFiles}
          title="تصویر خود را برای کاهش حجم و تغییر اندازه انتخاب کنید"
          subtitle="مقایسه زنده حجم قبل و بعد · خروجی WebP، JPEG و PNG"
          buttonLabel="انتخاب تصویر"
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/50">
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">فرمت خروجی</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/webp' | 'image/png')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="image/webp">WebP (بهترین فشرده‌سازی)</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/png">PNG (بدون افت)</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                کیفیت ({formatFaNumber(quality)}٪)
              </span>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                disabled={format === 'image/png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-700 disabled:opacity-40 dark:accent-blue-500"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">عرض (پیکسل)</span>
              <input
                type="number"
                dir="ltr"
                min={16}
                max={origSize.w * 2}
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value) || origSize.w)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">ارتفاع (پیکسل)</span>
              <input
                type="number"
                dir="ltr"
                min={16}
                max={origSize.h * 2}
                disabled={keepAspect}
                value={keepAspect && origSize.w > 0 ? Math.round((maxWidth * origSize.h) / origSize.w) : maxHeight}
                onChange={(e) => setMaxHeight(Number(e.target.value) || origSize.h)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer dark:text-slate-300">
              <input
                type="checkbox"
                checked={keepAspect}
                onChange={(e) => setKeepAspect(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-blue-700"
              />
              <span>حفظ نسبت تصویر</span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
                <span>تصویر جدید</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!output}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <Download className="h-4 w-4" />
                <span>دانلود تصویر بهینه‌شده</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-100">تصویر اصلی</span>
                <span className="tabular-nums">
                  {formatFaNumber(origSize.w)}×{formatFaNumber(origSize.h)} · {formatBytes(file.size)}
                </span>
              </div>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                {origUrl && (
                  <img src={origUrl} alt="تصویر اصلی" className="max-h-full max-w-full object-contain" />
                )}
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-100">خروجی بهینه‌شده</span>
                <span className="tabular-nums">
                  {output
                    ? `${formatFaNumber(output.width)}×${formatFaNumber(output.height)} · ${formatBytes(output.blob.size)}${
                        savingPercent > 0 ? ` (${formatFaNumber(savingPercent)}٪ کمتر)` : ''
                      }`
                    : 'در حال محاسبه...'}
                </span>
              </div>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                {output && (
                  <img src={output.url} alt="خروجی بهینه‌شده" className="max-h-full max-w-full object-contain" />
                )}
              </div>
            </div>
          </div>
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
