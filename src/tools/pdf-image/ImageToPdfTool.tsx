import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, formatFaNumber } from '../../utils/persian';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

async function imageFileToPngBytes(file: File): Promise<{ bytes: Uint8Array; isJpeg: boolean }> {
  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isJpeg: true };
  }
  if (file.type === 'image/png') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), isJpeg: false };
  }
  // Convert WebP/other browser-supported formats to PNG via canvas
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('مرورگر امکان پردازش تصویر را ندارد.');
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('تبدیل تصویر ناموفق بود.'))), 'image/png');
  });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), isJpeg: false };
}

export function ImageToPdfTool() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<number>(24);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: File[]) => {
    setError(null);
    const valid = files.filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setError('لطفاً فقط فایل تصویری (JPG، PNG یا WebP) انتخاب کنید.');
      return;
    }
    const next = valid.map((file) => ({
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
    setError(null);
    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of items) {
        const { bytes, isJpeg } = await imageFileToPngBytes(item.file);
        const embedded = isJpeg ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);

        if (pageSize === 'fit') {
          const page = pdfDoc.addPage([embedded.width + margin * 2, embedded.height + margin * 2]);
          page.drawImage(embedded, {
            x: margin,
            y: margin,
            width: embedded.width,
            height: embedded.height,
          });
        } else {
          const baseW = pageSize === 'a4' ? 595.28 : 612;
          const baseH = pageSize === 'a4' ? 841.89 : 792;
          const pageW = orientation === 'portrait' ? baseW : baseH;
          const pageH = orientation === 'portrait' ? baseH : baseW;

          const availW = Math.max(40, pageW - margin * 2);
          const availH = Math.max(40, pageH - margin * 2);
          const scale = Math.min(availW / embedded.width, availH / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;

          const page = pdfDoc.addPage([pageW, pageH]);
          page.drawImage(embedded, {
            x: (pageW - drawW) / 2,
            y: (pageH - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes.slice().buffer], { type: 'application/pdf' });
      downloadBlob(blob, 'abzarkhaneh-images.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ساخت فایل PDF با خطا مواجه شد.');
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
        subtitle="پشتیبانی از JPG، PNG و WebP · تمام مراحل در مرورگر انجام می‌شود"
        buttonLabel="افزودن تصویر"
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <>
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
              <span>ساخت و دانلود PDF ({formatFaNumber(items.length)} تصویر)</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
