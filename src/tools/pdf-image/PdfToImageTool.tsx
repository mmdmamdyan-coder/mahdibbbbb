import { useState } from 'react';
import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import { Download, Loader2, PackageOpen } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, formatFaNumber } from '../../utils/persian';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState(1.5);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);

  const renderPdf = async (selectedFile: File, outFormat: 'image/png' | 'image/jpeg', renderScale: number) => {
    setLoading(true);
    setError(null);
    setPages([]);
    setProgress('در حال خواندن فایل PDF...');

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const total = Math.min(pdf.numPages, 25); // Safe browser limit
      const rendered: RenderedPage[] = [];

      for (let i = 1; i <= total; i++) {
        setProgress(`در حال تبدیل صفحه ${formatFaNumber(i)} از ${formatFaNumber(total)}...`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: renderScale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('مرورگر امکان رندر صفحه را ندارد.');

        if (outFormat === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('خطا در ساخت تصویر'))),
            outFormat,
            outFormat === 'image/jpeg' ? 0.92 : undefined
          );
        });
        const dataUrl = canvas.toDataURL(outFormat, outFormat === 'image/jpeg' ? 0.92 : undefined);
        rendered.push({
          pageNumber: i,
          dataUrl,
          blob,
          width: canvas.width,
          height: canvas.height,
        });
      }

      setPages(rendered);
      if (pdf.numPages > 25) {
        setError(`برای حفظ سرعت مرورگر، ۲۵ صفحه اول از ${formatFaNumber(pdf.numPages)} صفحه تبدیل شد.`);
      }
    } catch {
      setError('تبدیل PDF به تصویر ناموفق بود. مطمئن شوید فایل سالم و بدون رمز است.');
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  const handleFiles = (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFile(f);
    void renderPdf(f, format, scale);
  };

  const downloadAllZip = async () => {
    if (pages.length === 0 || !file) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const base = file.name.replace(/\.pdf$/i, '');
      pages.forEach((p) => {
        zip.file(`${base}-page-${String(p.pageNumber).padStart(2, '0')}.${ext}`, p.blob);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      downloadBlob(content, `${base}-images.zip`);
    } finally {
      setZipping(false);
    }
  };

  const ext = format === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">فرمت تصویر خروجی</span>
          <select
            value={format}
            onChange={(e) => {
              const next = e.target.value as 'image/png' | 'image/jpeg';
              setFormat(next);
              if (file) void renderPdf(file, next, scale);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="image/png">PNG (شفاف و دقیق برای متن)</option>
            <option value="image/jpeg">JPG (حجم کمتر)</option>
          </select>
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">کیفیت و مقیاس</span>
          <select
            value={scale}
            onChange={(e) => {
              const next = Number(e.target.value);
              setScale(next);
              if (file) void renderPdf(file, format, next);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value={1}>معمولی (1x)</option>
            <option value={1.5}>بالا (1.5x)</option>
            <option value={2}>بسیار بالا (2x)</option>
          </select>
        </label>
      </div>

      {!file && (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={handleFiles}
          title="فایل PDF را برای تبدیل صفحات به تصویر انتخاب کنید"
          subtitle="امکان دانلود تکی هر صفحه یا دانلود یکجا به صورت ZIP"
          buttonLabel="انتخاب PDF"
        />
      )}

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100" dir="ltr">
              {file.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {formatBytes(file.size)} · {pages.length > 0 ? `${formatFaNumber(pages.length)} صفحه آماده` : 'در حال پردازش'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPages([]);
                setError(null);
              }}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              تغییر فایل
            </button>
            {pages.length > 1 && (
              <button
                type="button"
                onClick={downloadAllZip}
                disabled={zipping}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {zipping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PackageOpen className="h-3.5 w-3.5" />}
                <span>دانلود همه (ZIP)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-blue-700 dark:text-blue-400" />
          <span>{progress}</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
          {error}
        </div>
      )}

      {pages.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <div
              key={p.pageNumber}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex aspect-[3/4] items-center justify-center bg-slate-100 p-2 dark:bg-slate-800/70">
                <img
                  src={p.dataUrl}
                  alt={`صفحه ${formatFaNumber(p.pageNumber)}`}
                  className="max-h-full max-w-full rounded object-contain shadow-sm"
                />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-2.5 dark:border-slate-800">
                <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  صفحه {formatFaNumber(p.pageNumber)} · {formatBytes(p.blob.size)}
                </span>
                <button
                  type="button"
                  onClick={() => downloadBlob(p.blob, `page-${p.pageNumber}.${ext}`)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>دانلود</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
