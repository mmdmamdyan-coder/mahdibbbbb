import { useMemo, useState } from 'react';
import { formatFaNumber, parseLocalizedNumber } from '../../utils/persian';

export function BmiCalculatorTool() {
  const [heightInput, setHeightInput] = useState('175');
  const [weightInput, setWeightInput] = useState('72');
  const [ageInput, setAgeInput] = useState('30');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activity, setActivity] = useState(1.375);

  const result = useMemo(() => {
    const hCm = parseLocalizedNumber(heightInput);
    const wKg = parseLocalizedNumber(weightInput);
    const age = parseLocalizedNumber(ageInput);

    if (!Number.isFinite(hCm) || hCm < 50 || hCm > 260 || !Number.isFinite(wKg) || wKg < 10 || wKg > 350) {
      return null;
    }

    const hM = hCm / 100;
    const bmi = wKg / (hM * hM);
    const minIdeal = 18.5 * hM * hM;
    const maxIdeal = 24.9 * hM * hM;

    let category = 'وزن طبیعی';
    let colorClass = 'text-teal-700 dark:text-teal-400';
    let note = 'شاخص توده بدنی شما در محدوده استاندارد و سالم قرار دارد.';
    if (bmi < 18.5) {
      category = 'کمبود وزن';
      colorClass = 'text-amber-700 dark:text-amber-400';
      note = 'وزن شما کمتر از محدوده نرمال است؛ تغذیه متعادل و مشورت با متخصص توصیه می‌شود.';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'اضافه‌وزن';
      colorClass = 'text-amber-700 dark:text-amber-400';
      note = 'اندکی بالاتر از محدوده نرمال؛ فعالیت بدنی منظم می‌تواند به تعادل وزن کمک کند.';
    } else if (bmi >= 30) {
      category = 'چاقی';
      colorClass = 'text-red-700 dark:text-red-400';
      note = 'برای بررسی دقیق‌تر و برنامه اصولی، مشورت با پزشک یا متخصص تغذیه پیشنهاد می‌شود.';
    }

    const validAge = Number.isFinite(age) && age > 5 && age < 120 ? age : 30;
    const bmr =
      gender === 'male'
        ? 10 * wKg + 6.25 * hCm - 5 * validAge + 5
        : 10 * wKg + 6.25 * hCm - 5 * validAge - 161;
    const tdee = bmr * activity;

    return { bmi, category, colorClass, note, minIdeal, maxIdeal, bmr, tdee };
  }, [heightInput, weightInput, ageInput, gender, activity]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800 dark:bg-slate-900/50">
        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">قد (سانتی‌متر)</span>
          <input
            type="text"
            dir="ltr"
            value={heightInput}
            onChange={(e) => setHeightInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">وزن (کیلوگرم)</span>
          <input
            type="text"
            dir="ltr"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">سن (سال)</span>
          <input
            type="text"
            dir="ltr"
            value={ageInput}
            onChange={(e) => setAgeInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">جنسیت</span>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as 'male' | 'female')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="male">مرد</option>
            <option value="female">زن</option>
          </select>
        </label>

        <label className="space-y-1.5 text-sm">
          <span className="block font-medium text-slate-700 dark:text-slate-300">میزان فعالیت</span>
          <select
            value={activity}
            onChange={(e) => setActivity(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value={1.2}>کم‌تحرک</option>
            <option value={1.375}>فعالیت سبک</option>
            <option value={1.55}>فعالیت متوسط</option>
            <option value={1.725}>فعالیت زیاد</option>
          </select>
        </label>
      </div>

      {result ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">شاخص توده بدنی (BMI)</p>
              <p className={`mt-2 text-3xl font-bold tabular-nums ${result.colorClass}`}>
                {formatFaNumber(result.bmi, 1)}
              </p>
              <p className={`mt-1 text-xs font-medium ${result.colorClass}`}>{result.category}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">محدوده وزن ایده‌آل</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatFaNumber(result.minIdeal, 1)} تا {formatFaNumber(result.maxIdeal, 1)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">کیلوگرم</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs text-slate-500 dark:text-slate-400">کالری روزانه تقریبی (نگهداری)</p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {formatFaNumber(Math.round(result.tdee))}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                سوخت‌وساز پایه: {formatFaNumber(Math.round(result.bmr))} کیلوکالری
              </p>
            </div>
          </div>

          <p className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {result.note}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          لطفاً قد (۵۰ تا ۲۶۰ سانتی‌متر) و وزن (۱۰ تا ۳۵۰ کیلوگرم) معتبر وارد کنید.
        </div>
      )}
    </div>
  );
}
