import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadFileUrl, formatBytes, formatFaNumber } from '../../utils/persian';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

const MAX_IMAGES = 50;
const MAX_IMAGE_EDGE = 1600;

async function imageFileToJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('مرورگر امکان آماده‌سازی تصویر را ندارد.');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error('فشرده‌سازی تصویر ناموفق بود.')),
      'image/jpeg',
      0.76
    );
  });
}

export function ImageToPdfTool() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<number>(24);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: File[]) => {
    setError(null);
    const valid = files.filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setError('لطفاً فقط فایل تصویری (JPG، PNG یا WebP) انتخاب کنید.');
      return;
    }
    const remaining = MAX_IMAGES - items.length;
    if (remaining <= 0) {
      setError('حداکثر ۵۰ تصویر می‌توانید انتخاب کنید.');
      return;
    }
    const accepted = valid.slice(0, remaining);
    if (accepted.length < valid.length) {
      setError('حداکثر ۵۰ تصویر قابل انتخاب است؛ بقیه تصاویر اضافه نشدند.');
    }
    const next = accepted.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const moveItem = (index: number, delta: number) => {
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setItems([]);
    setError(null);
  };

  const generatePdf = async () => {
    if (items.length === 0) return;
    setLoading(true);
    setProgress(0);
    setStatus('در حال آماده‌سازی تصاویر…');
    setError(null);
    try {
      const form = new FormData();
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        setStatus(`در حال فشرده‌سازی تصویر ${i + 1} از ${items.length}…`);
        const image = await imageFileToJpeg(item.file);
        form.append('images', image, `image-${i + 1}.jpg`);
      }
      form.append('pageSize', pageSize);
      form.append('orientation', orientation);
      form.append('margin', String(margin));
      setStatus('در حال آپلود تصاویر به سرور…');

      const data = await new Promise<{ success: boolean; url?: string; error?: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'https://hidden-fog-e979.mahdibarati545-66d.workers.dev/api/files/convert-image');
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 85));
        };
        xhr.upload.onload = () => setStatus('آپلود تمام شد؛ سرور در حال ساخت PDF است…');
        xhr.onload = () => {
          let response: { success?: boolean; url?: string; error?: string };
          try {
            response = JSON.parse(xhr.responseText);
          } catch {
            reject(new Error('پاسخ سرور قابل خواندن نیست.'));
            return;
          }
          if (xhr.status < 200 || xhr.status >= 300 || !response.success || !response.url) {
            reject(new Error(response.error || `خطای سرور (${xhr.status})`));
            return;
          }
          resolve(response as { success: boolean; url: string });
        };
        xhr.onerror = () => reject(new Error('ارتباط با سرور برقرار نشد؛ اینترنت را بررسی کنید.'));
        xhr.ontimeout = () => reject(new Error('زمان انتظار برای سرور تمام شد. دوباره تلاش کنید.'));
        xhr.timeout = 180000;
        xhr.send(form);
      });

      setProgress(100);
      setStatus('PDF آماده شد؛ در حال آماده‌سازی دانلود…');
      downloadFileUrl(data.url!, 'abzarkhaneh-images.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ساخت فایل PDF با خطا مواجه شد.');
      setStatus('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/png,image/jpeg,image/webp"
        multiple
        onFiles={handleFiles}
        title="تصاویر خود را اینجا رها کنید یا انتخاب نمایید"
        subtitle="تا ۵۰ تصویر · فشرده‌سازی خودکار برای ارسال آسان‌تر · ساخت PDF روی سرور"
        buttonLabel="افزودن تصویر"
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {formatFaNumber(items.length)} از ۵۰ تصویر انتخاب شده است؛ تصاویر بزرگ پیش از ارسال کوچک و فشرده می‌شوند.
          </p>
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/50">
            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">اندازه صفحه</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter' | 'fit')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="a4">A4 استاندارد</option>
                <option value="letter">Letter</option>
                <option value="fit">مطابق ابعاد هر تصویر</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">جهت صفحه</span>
              <select
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="portrait">عمودی</option>
                <option value="landscape">افقی</option>
              </select>
            </label>

            <label className="space-y-1.5 text-sm">
              <span className="block font-medium text-slate-700 dark:text-slate-300">
                حاشیه اطراف ({formatFaNumber(margin)} نقطه)
              </span>
              <input
                type="range"
                min={0}
                max={64}
                step={4}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="mt-2 w-full accent-blue-700 dark:accent-blue-500"
              />
            </label>
          </div>

          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {items.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-4 p-3">
                <span className="w-6 text-center text-xs font-medium text-slate-500 tabular-nums">
                  {formatFaNumber(idx + 1)}
                </span>
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100" dir="ltr">
                    {item.file.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatBytes(item.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="جابه‌جایی به بالا"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label="جابه‌جایی به پایین"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="حذف تصویر"
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {loading && (
            <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200" role="status" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <span>{status}</span>
                <span className="tabular-nums">{formatFaNumber(progress)}٪</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-blue-200 dark:bg-blue-900">
                <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs opacity-80">پس از پایان آپلود، سرور PDF را می‌سازد. ممکن است این مرحله کمی زمان ببرد.</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              پاک کردن لیست
            </button>
            <button
              type="button"
              onClick={generatePdf}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>{loading ? 'در حال ساخت PDF…' : `ساخت و دانلود PDF (${formatFaNumber(items.length)} تصویر)`}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
