import { useEffect, useState } from 'react';

const API = 'https://hidden-fog-e979.mahdibarati545-66d.workers.dev';

type Ad = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  link?: string;
  active: boolean;
  placement?: 'home' | 'tools' | 'all';
  startAt?: string;
  endAt?: string;
};

export function AdsBanner({ placement = 'home' }: { placement?: 'home' | 'tools' }) {
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/api/ads`)
      .then((response) => response.ok ? response.json() : [])
      .then((data: unknown) => {
        if (!cancelled && Array.isArray(data)) {
          const now = Date.now();
          setAds(data.filter((ad): ad is Ad => {
            if (!ad || typeof ad !== 'object') return false;
            const item = ad as Ad;
            const starts = !item.startAt || new Date(item.startAt).getTime() <= now;
            const notEnded = !item.endAt || new Date(item.endAt).getTime() >= now;
            const matchesPlacement = !item.placement || item.placement === 'all' || item.placement === placement;
            return Boolean(item.active && typeof item.title === 'string' && starts && notEnded && matchesPlacement);
          }));
        }
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [placement]);

  useEffect(() => {
    if (ads.length === 0) return;
    for (const ad of ads) {
      fetch(`${API}/api/ads/impression`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ad.id }),
        keepalive: true
      }).catch(() => undefined);
    }
  }, [ads]);

  if (ads.length === 0) return null;

  return (
    <section aria-label="تبلیغات" className="grid gap-3 sm:grid-cols-2">
      {ads.map((ad) => (
        <article key={ad.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1620]">
          {ad.imageUrl && (
            <img src={ad.imageUrl} alt={ad.title} loading="lazy" className="max-h-52 w-full object-cover" />
          )}
          <div className="p-4">
            <p className="mb-1 text-[11px] font-medium text-slate-400">تبلیغات</p>
            <h2 className="font-bold text-slate-900 dark:text-white">{ad.title}</h2>
            {ad.description && <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{ad.description}</p>}
            {ad.link && (
              <a href={ad.link} target="_blank" rel="noopener noreferrer" onClick={() => {
                fetch(`${API}/api/ads/click`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ id: ad.id }),
                  keepalive: true
                }).catch(() => undefined);
              }} className="mt-3 inline-block text-sm font-semibold text-blue-700 dark:text-blue-400">
                مشاهده
              </a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
