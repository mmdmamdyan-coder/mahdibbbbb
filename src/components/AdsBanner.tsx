import { useEffect, useState } from 'react';

const API = 'https://hidden-fog-e979.mahdibarati545-66d.workers.dev';

type Ad = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  link?: string;
  active: boolean;
};

export function AdsBanner() {
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/api/ads`)
      .then((response) => response.ok ? response.json() : [])
      .then((data: unknown) => {
        if (!cancelled && Array.isArray(data)) {
          setAds(data.filter((ad): ad is Ad =>
            Boolean(ad && typeof ad === 'object' &&
              (ad as Ad).active && typeof (ad as Ad).title === 'string')
          ));
        }
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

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
              <a href={ad.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-blue-700 dark:text-blue-400">
                مشاهده
              </a>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
