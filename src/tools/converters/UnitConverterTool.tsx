import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { formatEnNumber, formatFaNumber, parseLocalizedNumber } from '../../utils/persian';

interface UnitDef {
  id: string;
  label: string;
  factor: number; // to base unit (not used for temperature)
}

interface CategoryDef {
  id: string;
  label: string;
  units: UnitDef[];
}

const CATEGORIES: CategoryDef[] = [
  {
    id: 'length',
    label: 'طول و مسافت',
    units: [
      { id: 'mm', label: 'میلی‌متر (mm)', factor: 0.001 },
      { id: 'cm', label: 'سانتی‌متر (cm)', factor: 0.01 },
      { id: 'm', label: 'متر (m)', factor: 1 },
      { id: 'km', label: 'کیلومتر (km)', factor: 1000 },
      { id: 'in', label: 'اینچ (in)', factor: 0.0254 },
      { id: 'ft', label: 'فوت (ft)', factor: 0.3048 },
      { id: 'yd', label: 'یارد (yd)', factor: 0.9144 },
      { id: 'mi', label: 'مایل (mi)', factor: 1609.344 },
    ],
  },
  {
    id: 'weight',
    label: 'وزن و جرم',
    units: [
      { id: 'mg', label: 'میلی‌گرم (mg)', factor: 0.000001 },
      { id: 'g', label: 'گرم (g)', factor: 0.001 },
      { id: 'kg', label: 'کیلوگرم (kg)', factor: 1 },
      { id: 't', label: 'تن متریک (t)', factor: 1000 },
      { id: 'oz', label: 'اونس (oz)', factor: 0.0283495231 },
      { id: 'lb', label: 'پوند (lb)', factor: 0.45359237 },
      { id: 'mesghal', label: 'مثقال', factor: 0.0046083 },
    ],
  },
  {
    id: 'temperature',
    label: 'دما',
    units: [
      { id: 'c', label: 'سلسیوس (°C)', factor: 1 },
      { id: 'f', label: 'فارنهایت (°F)', factor: 1 },
      { id: 'k', label: 'کلوین (K)', factor: 1 },
    ],
  },
  {
    id: 'area',
    label: 'مساحت',
    units: [
      { id: 'cm2', label: 'سانتی‌متر مربع', factor: 0.0001 },
      { id: 'm2', label: 'متر مربع (m²)', factor: 1 },
      { id: 'ha', label: 'هکتار', factor: 10000 },
      { id: 'km2', label: 'کیلومتر مربع', factor: 1000000 },
      { id: 'ft2', label: 'فوت مربع', factor: 0.09290304 },
      { id: 'acre', label: 'جریب / ایکر (acre)', factor: 4046.8564 },
    ],
  },
  {
    id: 'volume',
    label: 'حجم',
    units: [
      { id: 'ml', label: 'میلی‌لیتر (cc)', factor: 0.001 },
      { id: 'l', label: 'لیتر (L)', factor: 1 },
      { id: 'm3', label: 'متر مکعب (m³)', factor: 1000 },
      { id: 'gal', label: 'گالن آمریکا', factor: 3.785411784 },
      { id: 'cup', label: 'فنجان استاندارد', factor: 0.24 },
    ],
  },
  {
    id: 'speed',
    label: 'سرعت',
    units: [
      { id: 'ms', label: 'متر بر ثانیه (m/s)', factor: 1 },
      { id: 'kmh', label: 'کیلومتر بر ساعت (km/h)', factor: 1 / 3.6 },
      { id: 'mph', label: 'مایل بر ساعت (mph)', factor: 0.44704 },
      { id: 'kn', label: 'گره دریایی (knot)', factor: 0.514444 },
    ],
  },
  {
    id: 'data',
    label: 'حجم داده دیجیتال',
    units: [
      { id: 'bit', label: 'بیت (bit)', factor: 0.125 },
      { id: 'b', label: 'بایت (B)', factor: 1 },
      { id: 'kb', label: 'کیلوبایت (KB)', factor: 1024 },
      { id: 'mb', label: 'مگابایت (MB)', factor: 1024 ** 2 },
      { id: 'gb', label: 'گیگابایت (GB)', factor: 1024 ** 3 },
      { id: 'tb', label: 'ترابایت (TB)', factor: 1024 ** 4 },
    ],
  },
];

function convertValue(categoryId: string, value: number, fromId: string, toId: string, units: UnitDef[]): number {
  if (categoryId === 'temperature') {
    let celsius = value;
    if (fromId === 'f') celsius = (value - 32) * (5 / 9);
    else if (fromId === 'k') celsius = value - 273.15;

    if (toId === 'c') return celsius;
    if (toId === 'f') return celsius * (9 / 5) + 32;
    return celsius + 273.15;
  }

  const fromUnit = units.find((u) => u.id === fromId);
  const toUnit = units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return NaN;
  const baseValue = value * fromUnit.factor;
  return baseValue / toUnit.factor;
}

export function UnitConverterTool() {
  const [categoryId, setCategoryId] = useState('length');
  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];

  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('m');
  const [inputVal, setInputVal] = useState('5');

  const handleCategoryChange = (nextId: string) => {
    setCategoryId(nextId);
    const cat = CATEGORIES.find((c) => c.id === nextId);
    if (cat && cat.units.length >= 2) {
      setFromUnit(cat.units[0].id);
      setToUnit(cat.units[Math.min(2, cat.units.length - 1)].id);
    }
  };

  const swap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const numericInput = parseLocalizedNumber(inputVal);
  const converted = useMemo(() => {
    if (!Number.isFinite(numericInput)) return NaN;
    return convertValue(categoryId, numericInput, fromUnit, toUnit, category.units);
  }, [categoryId, numericInput, fromUnit, toUnit, category.units]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-800/80">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => handleCategoryChange(c.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryId === c.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 items-end gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 md:grid-cols-[1fr_1fr_auto_1fr] dark:border-slate-800 dark:bg-slate-900/50">
        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">مقدار</span>
          <input
            type="text"
            dir="ltr"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">از واحد</span>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={swap}
          aria-label="جابه‌جایی واحد مبدا و مقصد"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">به واحد</span>
          <select
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {category.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {Number.isFinite(converted) && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">نتیجه تبدیل</p>
            <p className="mt-2 text-3xl font-bold text-blue-700 tabular-nums dark:text-blue-400">
              {formatFaNumber(converted, 6)}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {category.units.find((u) => u.id === toUnit)?.label} ·{' '}
              <span className="font-mono text-xs" dir="ltr">
                {formatEnNumber(converted, 6)}
              </span>
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              معادل در تمام واحدهای {category.label}
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {category.units.map((u) => {
                const v = convertValue(categoryId, numericInput, fromUnit, u.id, category.units);
                return (
                  <div
                    key={u.id}
                    className={`flex items-center justify-between px-4 py-2.5 text-sm ${
                      u.id === toUnit ? 'bg-blue-50/60 dark:bg-blue-950/30' : ''
                    }`}
                  >
                    <span className="text-slate-700 dark:text-slate-300">{u.label}</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100" dir="ltr">
                      {formatEnNumber(v, 6)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
