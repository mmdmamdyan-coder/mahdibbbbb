import { useEffect, useRef, useState } from 'react';
import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatFaNumber } from '../../utils/persian';

export function ImageToolsTool() {
  const [file, setFile] = useState<File | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(false);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const renderCanvas = () => {
    const img = imageRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const rad = (rotation * Math.PI) / 180;
    const isSwapped = rotation % 180 !== 0;
    const w = isSwapped ? img.naturalHeight : img.naturalWidth;
    const h = isSwapped ? img.naturalWidth : img.naturalHeight;

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(rad);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)${grayscale ? ' grayscale(100%)' : ''}`;
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
  };

  useEffect(() => {
    renderCanvas();
  }, [rotation, flipX, flipY, brightness, contrast, grayscale, format]);

  const handleFiles = (files: File[]) => {
    setError(null);
    const f = files[0];
    if (!f || !f.type.startsWith('image/')) {
      setError('لطفاً یک تصویر معتبر انتخاب کنید.');
      return;
    }
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setFile(f);
      setRotation(0);
      setFlipX(false);
      setFlipY(false);
      setBrightness(100);
      setContrast(100);
      setGrayscale(false);
      URL.revokeObjectURL(url);
      setTimeout(renderCanvas, 0);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('خطا در بارگذاری تصویر.');
    };
    img.src = url;
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
        const base = file.name.replace(/\.[^.]+$/, '');
        downloadBlob(blob, `${base}-edited.${ext}`);
      },
      format,
      format === 'image/png' ? undefined : 0.92
    );
  };

  const resetFilters = () => {
    setRotation(0);
    setFlipX(false);
    setFlipY(false);
    setBrightness(100);
    setContrast(100);
    setGrayscale(false);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropzone
          accept="image/*"
          onFiles={handleFiles}
          title="تصویر خود را برای ویرایش سریع و تبدیل فرمت انتخاب کنید"
          subtitle="چرخش، قرینه‌سازی، روشنایی، کنتراست، سیاه‌وسفید و تبدیل فرمت"
          buttonLabel="انتخاب تصویر"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">چرخش و قرینه‌سازی</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>چرخش ۹۰°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 270) % 360)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>برعکس ۹۰°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipX((v) => !v)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    flipX
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <FlipHorizontal className="h-3.5 w-3.5" />
                  <span>قرینه افقی</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipY((v) => !v)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    flipY
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <FlipVertical className="h-3.5 w-3.5" />
                  <span>قرینه عمودی</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                  روشنایی: {formatFaNumber(brightness)}٪
                </span>
                <input
                  type="range"
                  min={40}
                  max={180}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                  کنتراست: {formatFaNumber(contrast)}٪
                </span>
                <input
                  type="range"
                  min={40}
                  max={180}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={grayscale}
                  onChange={(e) => setGrayscale(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-700"
                />
                <span>سیاه‌وسفید (Grayscale)</span>
              </label>
            </div>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">فرمت دانلود</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </label>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <Download className="h-4 w-4" />
                <span>دانلود تصویر</span>
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  بازنشانی
                </button>
                <button
                  type="button"
                  onClick={() => {
                    imageRef.current = null;
                    setFile(null);
                  }}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  تصویر جدید
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-4 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
            <canvas ref={canvasRef} className="max-h-[460px] max-w-full rounded-lg object-contain" />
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
