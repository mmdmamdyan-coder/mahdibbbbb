import { useState } from 'react';

const API = 'https://hidden-fog-e979.mahdibarati545-66d.workers.dev';

type Ad = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  link: string;
  active: boolean;
  placement?: 'home' | 'tools' | 'all';
  startAt?: string;
  endAt?: string;
};

type AdStats = { impressions: number; clicks: number };

export function AdsAdminPage() {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [ads, setAds] = useState<Ad[]>([]);
  const [stats, setStats] = useState<Record<string, AdStats>>({});
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [active, setActive] = useState(true);
  const [placement, setPlacement] = useState<'home' | 'tools' | 'all'>('home');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function loadAds(secret = password) {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`${API}/api/admin/ads`, {
        headers: { 'X-Admin-Password': secret }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'ورود ناموفق بود.');
      const loadedAds = Array.isArray(data) ? data : [];
      setAds(loadedAds);
      try {
        const statsResponse = await fetch(
          `${API}/api/admin/stats?ids=${encodeURIComponent(loadedAds.map((ad: Ad) => ad.id).join(','))}`,
          { headers: { 'X-Admin-Password': secret } }
        );
        if (statsResponse.ok) setStats(await statsResponse.json());
      } catch {
        // Statistics are optional until the Worker KV binding is configured.
      }
      setAuthenticated(true);
      setMessage('ورود موفق بود.');
    } catch (error) {
      setAuthenticated(false);
      setMessage(error instanceof Error ? error.message : 'خطا در ارتباط با سرور');
    } finally {
      setBusy(false);
    }
  }

  function resetForm() {
    setTitle('');
    setDescription('');
    setLink('');
    setImageUrl('');
    setActive(true);
    setPlacement('home');
    setStartAt('');
    setEndAt('');
    setEditingId(null);
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith('image/')) {
      setMessage('لطفاً یک فایل تصویری انتخاب کن.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setMessage('حجم تصویر باید کمتر از ۳ مگابایت باشد.');
      return;
    }

    setBusy(true);
    setMessage('در حال آپلود تصویر...');
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          resolve(result.split(',')[1] || '');
        };
        reader.onerror = () => reject(new Error('خواندن تصویر ناموفق بود.'));
        reader.readAsDataURL(file);
      });

      const response = await fetch(`${API}/api/admin/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': password
        },
        body: JSON.stringify({ contentType: file.type, data })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'آپلود تصویر ناموفق بود.');
      setImageUrl(result.imageUrl);
      setMessage('تصویر با موفقیت آپلود شد.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'خطا در آپلود تصویر');
    } finally {
      setBusy(false);
    }
  }

  async function saveAds(nextAds: Ad[]) {
    setBusy(true);
    setMessage('در حال ذخیره در GitHub...');
    try {
      const response = await fetch(`${API}/api/admin/ads`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Password': password
        },
        body: JSON.stringify({ ads: nextAds })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'ذخیره تبلیغات ناموفق بود.');
      setAds(nextAds);
      setMessage('تبلیغات ذخیره شد. انتشار سایت ممکن است کمی زمان ببرد.');
      resetForm();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'خطا در ذخیره تبلیغات');
    } finally {
      setBusy(false);
    }
  }

  function submitAd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setMessage('عنوان تبلیغ را وارد کن.');
      return;
    }
    const ad: Ad = {
      id: editingId || crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      imageUrl,
      link: link.trim(),
      active,
      placement,
      startAt: startAt ? new Date(startAt).toISOString() : '',
      endAt: endAt ? new Date(endAt).toISOString() : ''
    };
    const next = editingId
      ? ads.map((item) => item.id === editingId ? ad : item)
      : [...ads, ad];
    void saveAds(next);
  }

  function editAd(ad: Ad) {
    setEditingId(ad.id);
    setTitle(ad.title);
    setDescription(ad.description);
    setLink(ad.link);
    setImageUrl(ad.imageUrl);
    setActive(ad.active);
    setPlacement(ad.placement || 'home');
    setStartAt(ad.startAt ? new Date(ad.startAt).toISOString().slice(0, 16) : '');
    setEndAt(ad.endAt ? new Date(ad.endAt).toISOString().slice(0, 16) : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteAd(id: string) {
    if (!window.confirm('این تبلیغ از فهرست حذف شود؟')) return;
    await saveAds(ads.filter((ad) => ad.id !== id));
  }

  if (!authenticated) {
    return (
      <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
        <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-bold">ورود به پنل مدیریت</h1>
          <p className="mt-2 text-sm text-slate-500">برای مدیریت تبلیغات، رمز اختصاصی را وارد کن.</p>
          <form className="mt-6 space-y-4" onSubmit={(event) => { event.preventDefault(); void loadAds(); }}>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="رمز مدیریت"
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              required
            />
            <button disabled={busy || !password} className="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white disabled:opacity-50">
              {busy ? 'در حال بررسی...' : 'ورود'}
            </button>
          </form>
          {message && <p role="status" className="mt-4 text-sm text-rose-700">{message}</p>}
          <a href="/mahdibbbbb/" className="mt-6 inline-block text-sm text-blue-700">بازگشت به سایت</a>
        </section>
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">پنل مدیریت تبلیغات</h1>
            <p className="mt-1 text-sm text-slate-500">تغییرات از طریق GitHub ذخیره و منتشر می‌شوند.</p>
          </div>
          <button onClick={() => { setAuthenticated(false); setPassword(''); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">خروج</button>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">{editingId ? 'ویرایش تبلیغ' : 'افزودن تبلیغ جدید'}</h2>
          <form onSubmit={submitAd} className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              عنوان تبلیغ
              <input value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" required />
            </label>
            <label className="space-y-1 text-sm font-medium">
              لینک مقصد (اختیاری)
              <input type="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://example.com" className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            <label className="space-y-1 text-sm font-medium">
              محل نمایش
              <select value={placement} onChange={(event) => setPlacement(event.target.value as 'home' | 'tools' | 'all')} className="w-full rounded-lg border border-slate-300 px-3 py-2">
                <option value="home">صفحه اصلی</option>
                <option value="tools">صفحات ابزارها</option>
                <option value="all">همه صفحات</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              شروع نمایش (اختیاری)
              <input type="datetime-local" value={startAt} onChange={(event) => setStartAt(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            <label className="space-y-1 text-sm font-medium">
              پایان نمایش (اختیاری)
              <input type="datetime-local" value={endAt} onChange={(event) => setEndAt(event.target.value)} min={startAt || undefined} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            <label className="space-y-1 text-sm font-medium md:col-span-2">
              توضیحات
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2" />
            </label>
            <div className="space-y-2 text-sm md:col-span-2">
              <label className="block font-medium">تصویر تبلیغ (حداکثر ۳ مگابایت)</label>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadImage(file); event.currentTarget.value = ''; }} />
              {imageUrl && <img src={imageUrl} alt="پیش‌نمایش تبلیغ" className="max-h-44 rounded-lg border border-slate-200 object-contain" />}
            </div>
            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
              تبلیغ فعال باشد
            </label>
            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button disabled={busy} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                {editingId ? 'ذخیره ویرایش' : 'افزودن تبلیغ'}
              </button>
              {editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm">لغو ویرایش</button>}
            </div>
          </form>
          {message && <p role="status" className="mt-4 text-sm text-slate-600">{message}</p>}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">تبلیغات ثبت‌شده ({ads.length})</h2>
          {ads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">هنوز تبلیغی ثبت نشده است.</div>
          ) : ads.map((ad) => (
            <article key={ad.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
              {ad.imageUrl && <img src={ad.imageUrl} alt="" className="h-20 w-28 rounded-lg border border-slate-200 object-cover" />}
              <div className="min-w-0 flex-1">
                <h3 className="font-bold">{ad.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{ad.description}</p>
                <span className={ad.active ? 'mt-2 inline-block text-xs text-green-700' : 'mt-2 inline-block text-xs text-slate-500'}>
                  {ad.active ? 'فعال' : 'غیرفعال'}
                </span>
                <p className="mt-1 text-xs text-slate-500">بازدید: {(stats[ad.id]?.impressions ?? 0).toLocaleString('fa-IR')} | کلیک: {(stats[ad.id]?.clicks ?? 0).toLocaleString('fa-IR')}</p>
                <p className="mt-1 text-xs text-slate-500">محل نمایش: {ad.placement === 'tools' ? 'صفحات ابزارها' : ad.placement === 'all' ? 'همه صفحات' : 'صفحه اصلی'}</p>
                {(ad.startAt || ad.endAt) && <p className="mt-1 text-xs text-slate-500">زمان‌بندی: {ad.startAt ? new Date(ad.startAt).toLocaleString('fa-IR') : 'بدون شروع'} تا {ad.endAt ? new Date(ad.endAt).toLocaleString('fa-IR') : 'بدون پایان'}</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => editAd(ad)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">ویرایش</button>
                <button onClick={() => void deleteAd(ad.id)} className="rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-700">حذف</button>
              </div>
            </article>
          ))}
        </section>
        <a href="/mahdibbbbb/" className="inline-block text-sm text-blue-700">بازگشت به سایت</a>
      </div>
    </main>
  );
}
