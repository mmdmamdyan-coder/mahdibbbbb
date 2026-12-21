const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toEnglishDigits(input: string): string {
  let out = input;
  for (let i = 0; i < 10; i++) {
    out = out.replaceAll(PERSIAN_DIGITS[i], String(i));
    out = out.replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return out;
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function parseLocalizedNumber(input: string): number {
  const normalized = toEnglishDigits(input)
    .replaceAll(',', '')
    .replaceAll('،', '')
    .replaceAll('٬', '')
    .replaceAll(' ', '')
    .replaceAll('٫', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function formatFaNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const formatted = new Intl.NumberFormat('fa-IR', {
    maximumFractionDigits: maxDecimals,
  }).format(value);
  return formatted;
}

export function formatEnNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '۰ بایت';
  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${formatFaNumber(value, i === 0 ? 0 : 2)} ${units[i]}`;
}

// Accurate Persian Number-to-Words converter (supports up to trillions+)
const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const HUNDREDS = ['', 'یکصد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تیلیارد', 'کوادریلیون'];

function threeDigitsToWords(num: number): string {
  const parts: string[] = [];
  const h = Math.floor(num / 100);
  const rest = num % 100;
  if (h > 0) parts.push(HUNDREDS[h]);
  if (rest >= 10 && rest < 20) {
    parts.push(TEENS[rest - 10]);
  } else {
    const t = Math.floor(rest / 10);
    const o = rest % 10;
    if (t > 0) parts.push(TENS[t]);
    if (o > 0) parts.push(ONES[o]);
  }
  return parts.join(' و ');
}

export function numberToPersianWords(raw: string | number): string {
  const cleaned = toEnglishDigits(String(raw))
    .replaceAll(',', '')
    .replaceAll('،', '')
    .replaceAll('٬', '')
    .replaceAll(' ', '')
    .replaceAll('٫', '.');

  if (!cleaned || cleaned === '-') return '';
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return 'عدد نامعتبر است';

  const isNegative = cleaned.startsWith('-');
  const absStr = isNegative ? cleaned.slice(1) : cleaned;
  const [intPart, decPart] = absStr.split('.');

  const trimmedInt = intPart.replace(/^0+/, '') || '0';
  let result = '';

  if (trimmedInt === '0') {
    result = 'صفر';
  } else {
    const groups: number[] = [];
    for (let i = trimmedInt.length; i > 0; i -= 3) {
      groups.push(Number(trimmedInt.slice(Math.max(0, i - 3), i)));
    }
    if (groups.length > SCALES.length) {
      return 'عدد بزرگ‌تر از محدوده پشتیبانی‌شده است';
    }
    const wordGroups: string[] = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      if (groups[i] === 0) continue;
      const gWord = threeDigitsToWords(groups[i]);
      const scale = SCALES[i];
      wordGroups.push(scale ? `${gWord} ${scale}` : gWord);
    }
    result = wordGroups.join(' و ');
  }

  if (decPart && Number(decPart) > 0) {
    const decLabels = ['دهم', 'صدم', 'هزارم', 'ده‌هزارم', 'صدهزارم', 'میلیونیم'];
    const trimmedDec = decPart.replace(/0+$/, '');
    const decNum = Number(trimmedDec);
    const label = decLabels[trimmedDec.length - 1];
    if (label && decNum < 1000000) {
      result += ` ممیز ${numberToPersianWords(decNum)} ${label}`;
    } else {
      result += ` ممیز ${trimmedDec.split('').map((d) => (d === '0' ? 'صفر' : ONES[Number(d)])).join(' ')}`;
    }
  }

  return isNegative ? `منفی ${result}` : result;
}

// Accurate Gregorian <-> Jalali (Solar Hijri) conversion (Jalaali algorithm)
function div(a: number, b: number): number {
  return Math.trunc(a / b);
}

function mod(a: number, b: number): number {
  return a - Math.trunc(a / b) * b;
}

const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192,
  2262, 2324, 2394, 2456, 3178,
];

function jalCal(jy: number) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jm = 0;
  let jump = 0;

  if (jy < jp || jy >= BREAKS[bl - 1]) {
    throw new Error('سال شمسی خارج از بازه مجاز است.');
  }

  for (let i = 1; i < bl; i++) {
    jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) {
    leapJ += 1;
  }

  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;

  return { leap, gy, march };
}

function g2d(gy: number, gm: number, gd: number): number {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * mod(gm + 9, 12) + 2, 5) +
    gd -
    34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number): { gy: number; gm: number; gd: number } {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function j2d(jy: number, jm: number, jd: number): number {
  const r = jalCal(jy);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

function d2j(jdn: number): { jy: number; jm: number; jd: number } {
  const gy = d2g(jdn).gy;
  let jy = gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;

  if (k >= 0) {
    if (k <= 185) {
      const jm = 1 + div(k, 31);
      const jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    } else {
      k -= 186;
    }
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  const jm = 7 + div(k, 30);
  const jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function isLeapJalaliYear(jy: number): boolean {
  return jalCal(jy).leap === 0;
}

export function jalaliMonthLength(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isLeapJalaliYear(jy) ? 30 : 29;
}

export function gregorianToJalali(gy: number, gm: number, gd: number) {
  return d2j(g2d(gy, gm, gd));
}

export function jalaliToGregorian(jy: number, jm: number, jd: number) {
  return d2g(j2d(jy, jm, jd));
}

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

export const GREGORIAN_MONTHS_FA = [
  'ژانویه',
  'فوریه',
  'مارس',
  'آوریل',
  'می',
  'ژوئن',
  'جولای',
  'آگوست',
  'سپتامبر',
  'اکتبر',
  'نوامبر',
  'دسامبر',
];

export const PERSIAN_WEEKDAYS = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
  'شنبه',
];

export function normalizePersianText(
  text: string,
  options: {
    fixArabicChars?: boolean;
    fixZwnj?: boolean;
    convertDigits?: 'keep' | 'fa' | 'en';
    fixPunctuationSpacing?: boolean;
    removeExtraSpaces?: boolean;
    removeEmptyLines?: boolean;
    stripHtml?: boolean;
    deduplicateLines?: boolean;
    sortLines?: boolean;
  }
): string {
  let out = text;

  if (options.stripHtml) {
    out = out.replace(/<[^>]*>/g, '');
  }

  if (options.fixArabicChars) {
    out = out
      .replaceAll('ي', 'ی')
      .replaceAll('ى', 'ی')
      .replaceAll('ك', 'ک')
      .replaceAll('ة', 'ه')
      .replaceAll('أ', 'ا')
      .replaceAll('إ', 'ا')
      .replaceAll('ؤ', 'و')
      .replaceAll('ۀ', 'ه')
      .replaceAll('ـ', '');
  }

  if (options.convertDigits === 'fa') {
    out = toPersianDigits(out);
  } else if (options.convertDigits === 'en') {
    out = toEnglishDigits(out);
  }

  if (options.fixZwnj) {
    out = out
      .replace(/(^|\s)(نمی|می)\s+(?=[\u0600-\u06FF])/g, '$1$2\u200c')
      .replace(/([\u0600-\u06FF])\s+(ها|های|هایی|تر|ترین|ام|ای|ایم|اید|اند)(?=\s|[.,،؛:!؟()»]|$)/g, '$1\u200c$2');
  }

  if (options.fixPunctuationSpacing) {
    out = out
      .replace(/\s+([.,،؛:!؟])/g, '$1')
      .replace(/([.,،؛:!؟])(?=[^\s\d.,،؛:!؟)»])/g, '$1 ');
  }

  if (options.removeExtraSpaces) {
    out = out
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .join('\n');
  }

  if (options.removeEmptyLines) {
    out = out
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .join('\n');
  }

  if (options.deduplicateLines) {
    const seen = new Set<string>();
    out = out
      .split('\n')
      .filter((line) => {
        const key = line.trim();
        if (!key) return !options.removeEmptyLines;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .join('\n');
  }

  if (options.sortLines) {
    out = out
      .split('\n')
      .sort((a, b) => a.localeCompare(b, 'fa'))
      .join('\n');
  }

  return out;
}

export function downloadBlob(blob: Blob, filename: string) {
  type EitaaWebApp = {
    downloadFile?: (params: { url: string; file_name: string }) => void;
    openLink?: (url: string, options?: { try_browser?: boolean }) => void;
  };

  const webApp = (window as Window & {
    Eitaa?: { WebApp?: EitaaWebApp };
  }).Eitaa?.WebApp;

  const noticeId = 'abzarkhaneh-download-fallback';
  document.getElementById(noticeId)?.remove();

  const notice = document.createElement('div');
  notice.id = noticeId;
  notice.dir = 'rtl';
  notice.style.cssText =
    'position:fixed;z-index:2147483647;right:12px;left:12px;bottom:12px;max-width:560px;margin:0 auto;padding:14px;border:1px solid #bfdbfe;border-radius:14px;background:#eff6ff;color:#1e3a8a;box-shadow:0 8px 30px rgba(15,23,42,.2);font:14px/1.8 system-ui,sans-serif;';
  const message = document.createElement('div');
  message.textContent = 'در حال آماده‌سازی فایل برای دریافت…';

  const action = document.createElement('button');
  action.type = 'button';
  action.textContent = blob.type === 'application/pdf' ? 'دریافت PDF' : 'دریافت فایل';
  action.disabled = true;
  action.style.cssText =
    'padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;margin-top:8px;';

  // نکته مهم: دانلودر ایتا باید مستقیماً در رویداد کلیک و بدون await فراخوانی شود.
  let downloadUrl: string | null = null;
  let objectUrl: string | null = null;

  action.addEventListener('click', () => {
    try {
      if (blob.type === 'application/pdf' && webApp?.downloadFile && downloadUrl) {
        webApp.downloadFile({ url: downloadUrl, file_name: filename });
        message.textContent = 'درخواست دانلود به ایتا ارسال شد.';
        return;
      }

      if (downloadUrl && webApp?.openLink) {
        webApp.openLink(downloadUrl);
        message.textContent = 'لینک فایل در ایتا باز شد.';
        return;
      }

      if (objectUrl) {
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        message.textContent = 'درخواست دریافت فایل ارسال شد.';
      }
    } catch (error) {
      message.textContent = error instanceof Error ? error.message : 'دریافت فایل ناموفق بود.';
    }
  });

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.textContent = 'بستن';
  closeButton.style.cssText =
    'padding:9px 14px;border:1px solid #bfdbfe;border-radius:9px;background:transparent;color:#1e3a8a;font:600 14px system-ui,sans-serif;cursor:pointer;margin:8px 0 0 8px;';
  closeButton.addEventListener('click', () => notice.remove());

  notice.append(message, action, closeButton);
  document.body.appendChild(notice);

  if (blob.type === 'application/pdf' && webApp?.downloadFile) {
    // آپلود قبل از کلیک؛ کلیک بعدی مستقیماً و هم‌زمان با gesture کاربر، SDK را صدا می‌زند.
    fetch('https://hidden-fog-e979.mahdibarati545-66d.workers.dev/api/files/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/pdf' },
      body: blob,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data?.success || typeof data.url !== 'string') {
          throw new Error(data?.error || 'آپلود موقت PDF ناموفق بود.');
        }
        downloadUrl = data.url;
        message.textContent = 'فایل آماده است؛ برای دانلود روی دکمه بزنید.';
        action.disabled = false;
      })
      .catch((error) => {
        message.textContent = error instanceof Error ? error.message : 'آماده‌سازی دانلود ناموفق بود.';
      });
  } else {
    objectUrl = URL.createObjectURL(blob);
    message.textContent = webApp?.downloadFile
      ? 'برای دریافت فایل روی دکمه بزنید.'
      : 'فایل آماده است؛ برای دریافت روی دکمه بزنید.';
    action.disabled = false;
  }

  window.setTimeout(() => {
    notice.remove();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }, 600000);
}


export function downloadFileUrl(url: string, filename: string) {
  type EitaaWebApp = {
    downloadFile?: (params: { url: string; file_name: string }) => void;
    openLink?: (url: string, options?: { try_browser?: boolean }) => void;
  };

  const webApp = (window as Window & { Eitaa?: { WebApp?: EitaaWebApp } }).Eitaa?.WebApp;
  const noticeId = 'abzarkhaneh-download-fallback';
  document.getElementById(noticeId)?.remove();

  const notice = document.createElement('div');
  notice.id = noticeId;
  notice.dir = 'rtl';
  notice.style.cssText = 'position:fixed;z-index:2147483647;right:12px;left:12px;bottom:12px;max-width:560px;margin:0 auto;padding:14px;border:1px solid #bfdbfe;border-radius:14px;background:#eff6ff;color:#1e3a8a;box-shadow:0 8px 30px rgba(15,23,42,.2);font:14px/1.8 system-ui,sans-serif;';

  const message = document.createElement('div');
  message.textContent = 'فایل PDF آماده است؛ برای دریافت روی دکمه بزنید.';
  const action = document.createElement('button');
  action.type = 'button';
  action.textContent = 'دریافت PDF';
  action.style.cssText = 'padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer;margin-top:8px;';
  action.addEventListener('click', () => {
    try {
      if (webApp?.downloadFile) {
        webApp.downloadFile({ url, file_name: filename });
        message.textContent = 'درخواست دانلود به ایتا ارسال شد.';
      } else if (webApp?.openLink) {
        webApp.openLink(url);
        message.textContent = 'لینک فایل در ایتا باز شد.';
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        link.remove();
        message.textContent = 'درخواست دریافت فایل ارسال شد.';
      }
    } catch (error) {
      message.textContent = error instanceof Error ? error.message : 'دریافت فایل ناموفق بود.';
    }
  });

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.textContent = 'بستن';
  closeButton.style.cssText = 'padding:9px 14px;border:1px solid #bfdbfe;border-radius:9px;background:transparent;color:#1e3a8a;font:600 14px system-ui,sans-serif;cursor:pointer;margin:8px 0 0 8px;';
  closeButton.addEventListener('click', () => notice.remove());
  notice.append(message, action, closeButton);
  document.body.appendChild(notice);
  window.setTimeout(() => notice.remove(), 600000);
}
