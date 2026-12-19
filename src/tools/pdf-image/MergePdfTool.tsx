import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Download, FileText, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, formatFaNumber } from '../../utils/persian';

interface PdfItem {
  id: string;
  file: File;
  pageCount: number;
}

export function MergePdfTool() {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    const pdfs = files.filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    if (pdfs.length === 0) {
      setError('لطفاً فقط فایل PDF انتخاب کنید.');
      return;
    }

    const loaded: PdfItem[] = [];
    for (const file of pdfs) {
      try {
        const buf = await file.arrayBuffer();
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
        loaded.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
          file,
          pageCount: doc.getPageCount(),
        });
      } catch {
        setError(`خواندن فایل «${file.name}» ممکن نشد. ممکن است فایل رمزگذاری‌شده یا آسیب‌دیده باشد.`);
      }
    }
    setItems((prev) => [...prev, ...loaded]);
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

  const mergePdfs = async () => {
    if (items.length < 2) {
      setError('برای ادغام، حداقل دو فایل PDF اضافه کنید.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      for (const item of items) {
        const buf = await item.file.arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const bytes = await merged.save();
      downloadBlob(new Blob([bytes.slice().buffer], { type: 'application/pdf' }), 'abzarkhaneh-merged.pdf');
    } catch {
      setError('ادغام فایل‌های PDF با خطا مواجه شد. مطمئن شوید هیچ‌یک از فایل‌ها رمز ندارند.');
    } finally {
      setLoading(false);
    }
  };

  const totalPages = items.reduce((acc, i) => acc + i.pageCount, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        onFiles={handleFiles}
        title="فایل‌های PDF را برای ادغام انتخاب یا رها کنید"
        subtitle="فایل‌ها بدون ارسال به سرور و فقط داخل مرورگر شما ترکیب می‌شوند"
        buttonLabel="افزودن PDF"
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <>
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {items.map((item, idx) => (
              <div key={item.id} className="flex items-center gap-3 p-3.5">
                <span className="w-6 text-center text-xs font-medium text-slate-500 tabular-nums">
                  {formatFaNumber(idx + 1)}
                </span>
                <FileText className="h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100" dir="ltr">
                    {item.file.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatFaNumber(item.pageCount)} صفحه · {formatBytes(item.file.size)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="بالا"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label="پایین"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((i) => i.id !== item.id))}
                    aria-label="حذف"
                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              مجموع: {formatFaNumber(items.length)} فایل · {formatFaNumber(totalPages)} صفحه
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setError(null);
                }}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                پاک کردن
              </button>
              <button
                type="button"
                onClick={mergePdfs}
                disabled={loading || items.length < 2}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                <span>ادغام و دانلود PDF</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
