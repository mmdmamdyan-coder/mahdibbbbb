import { useEffect, useState } from 'react';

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

const jalaliFormatter = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC'
});

function jalaliToGregorianDate(jy: number, jm: number, jd: number): Date {
  let yearStart: Date | null = null;
  for (let day = 19; day <= 23; day++) {
    const candidate = new Date(Date.UTC(jy + 621, 2, day));
    const p = Object.fromEntries(jalaliFormatter.formatToParts(candidate).map(x => [x.type, x.value]));
    if (Number(p.year) === jy && Number(p.month) === 1 && Number(p.day) === 1) {
      yearStart = candidate;
      break;
    }
  }
  if (!yearStart) throw new Error('تبدیل تاریخ شمسی ممکن نشد.');
  const yearEnd = (() => {
    for (let day = 19; day <= 23; day++) {
      const candidate = new Date(Date.UTC(jy + 622, 2, day));
      const p = Object.fromEntries(jalaliFormatter.formatToParts(candidate).map(x => [x.type, x.value]));
      if (Number(p.year) === jy + 1 && Number(p.month) === 1 && Number(p.day) === 1) return candidate;
    }
    throw new Error('تبدیل تاریخ شمسی ممکن نشد.');
  })();
  const yearLength = Math.round((yearEnd.getTime() - yearStart.getTime()) / 86400000);
  const maxDay = jm <= 6 ? 31 : jm <= 11 ? 30 : yearLength - 336;
  if (jm < 1 || jm > 12 || jd < 1 || jd > maxDay) throw new Error('تاریخ انتخاب‌شده معتبر نیست.');
  const offset = jm <= 6 ? (jm - 1) * 31 + jd - 1 : 186 + (jm - 7) * 30 + jd - 1;
  const utc = new Date(yearStart.getTime() + offset * 86400000);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

function jalaliDateTimeToLocal(value: string): string {
  const match = value.trim().match(/^(\\d{4})[/-](\\d{1,2})[/-](\\d{1,2})\\s+(\\d{1,2}):(\\d{2})$/);
  if (!match) throw new Error('تاریخ و ساعت را انتخاب کن.');
  const [, ys, ms, ds, hs, mins] = match;
  const hour = Number(hs), minute = Number(mins);
  if (hour > 23 || minute > 59) throw new Error('ساعت واردشده معتبر نیست.');
  const date = jalaliToGregorianDate(Number(ys), Number(ms), Number(ds));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(hour)}:${pad(minute)}`;
}

function JalaliDatePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const weekdays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
  const pad = (n: number) => String(n).padStart(2, '0');
  const currentParts = (date: Date) => {
    const parts = Object.fromEntries(jalaliFormatter.formatToParts(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))).map(p => [p.type, p.value]));
    return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) };
  };
  const today = currentParts(new Date());
  const selected = value.match(/^(\\d{4})[/-](\\d{1,2})[/-](\\d{1,2})\\s+(\\d{1,2}):(\\d{2})$/);
  const initial = selected ? { year: Number(selected[1]), month: Number(selected[2]), day: Number(selected[3]) } : today;
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const selectedTime = selected ? `${pad(Number(selected[4]))}:${pad(Number(selected[5]))}` : '12:00';
  const [time, setTime] = useState(selectedTime);
  useEffect(() => {
    if (selected) setTime(selectedTime);
    const shown = selected ? { year: Number(selected[1]), month: Number(selected[2]) } : today;
    setViewYear(shown.year);
    setViewMonth(shown.month);
  }, [value]);
  const firstDay = jalaliToGregorianDate(viewYear, viewMonth, 1);
  const offset = (firstDay.getDay() + 1) % 7;
  const nextMonth = viewMonth === 12 ? jalaliToGregorianDate(viewYear + 1, 1, 1) : jalaliToGregorianDate(viewYear, viewMonth + 1, 1);
  const daysInMonth = Math.round((nextMonth.getTime() - firstDay.getTime()) / 86400000);
  const goMonth = (delta: number) => {
    let y = viewYear, m = viewMonth + delta;
    if (m < 1) { y--; m = 12; }
    if (m > 12) { y++; m = 1; }
    setViewYear(y); setViewMonth(m);
  };
  const chooseDay = (day: number) => {
    onChange(`${viewYear}/${pad(viewMonth)}/${pad(day)} ${time}`);
    setOpen(false);
  };
  const chooseToday = () => {
    setViewYear(today.year); setViewMonth(today.month);
    onChange(`${today.year}/${pad(today.month)}/${pad(today.day)} ${time}`);
    setOpen(false);
  };
  return (
    <div className="relative">
      <div className="flex gap-2">
        <button type="button" onClick={() => setOpen(!open)} className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-right">
          {selected ? `${selected[3]}/${pad(Number(selected[2]))}/${selected[1]}` : 'انتخاب تاریخ شمسی'}
          <span className="mr-2 text-slate-400">▦</span>
        </button>
        <input aria-label="ساعت" type="time" value={time} onChange={e => {
          setTime(e.target.value);
          if (selected) onChange(`${selected[1]}/${pad(Number(selected[2]))}/${pad(Number(selected[3]))} ${e.target.value}`);
        }} className="w-32 rounded-lg border border-slate-300 px-2 py-2" />
      </div>
      {open && <div className="absolute right-0 z-30 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl" dir="rtl">
        <div className="mb-3 flex items-center justify-between">
          <button type="button" onClick={() => goMonth(1)} className="rounded-lg px-3 py-1 hover:bg-slate-100">‹</button>
          <strong>{monthNames[viewMonth - 1]} {viewYear.toLocaleString('fa-IR')}</strong>
          <button type="button" onClick={() => goMonth(-1)} className="rounded-lg px-3 py-1 hover:bg-slate-100">›</button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
          {weekdays.map(day => <span key={day} className="py-1">{day}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
            const isSelected = !!selected && Number(selected[1]) === viewYear && Number(selected[2]) === viewMonth && Number(selected[3]) === day;
            const isToday = today.year === viewYear && today.month === viewMonth && today.day === day;
            return <button type="button" key={day} onClick={() => chooseDay(day)} className={`rounded-lg py-2 text-sm hover:bg-blue-100 ${isSelected ? 'bg-blue-700 text-white hover:bg-blue-700' : isToday ? 'border border-blue-500 text-blue-700' : ''}`}>{day.toLocaleString('fa-IR')}</button>;
          })}
        </div>
        <div className="mt-3 flex justify-between border-t border-slate-100 pt-2">
          <button type="button" onClick={() => setOpen(false)} className="text-sm text-slate-500">بستن</button>
          <button type="button" onClick={chooseToday} className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">امروز</button>
        </div>
      </div>}
    </div>
  );
}

function localDateTimeToJalali(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const parts = Object.fromEntries(jalaliFormatter.formatToParts(utcDate).map(p => [p.type, p.value]));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${parts.year}/${pad(Number(parts.month))}/${pad(Number(parts.day))} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}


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
    let startIso = '';
    let endIso = '';
    try {
      startIso = startAt ? new Date(jalaliDateTimeToLocal(startAt)).toISOString() : '';
      endIso = endAt ? new Date(jalaliDateTimeToLocal(endAt)).toISOString() : '';
      if (startIso && endIso && new Date(endIso) < new Date(startIso)) {
        throw new Error('زمان پایان باید بعد از زمان شروع باشد.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'تاریخ واردشده معتبر نیست.');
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
      startAt: startIso,
      endAt: endIso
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
    setStartAt(localDateTimeToJalali(ad.startAt));
    setEndAt(localDateTimeToJalali(ad.endAt));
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
              <JalaliDatePicker value={startAt} onChange={setStartAt} />
            </label>
            <label className="space-y-1 text-sm font-medium">
              پایان نمایش (اختیاری)
              <JalaliDatePicker value={endAt} onChange={setEndAt} />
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
