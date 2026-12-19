import type { ToolCategoryMeta, ToolDefinition } from '../types/tools';

export const TOOL_CATEGORIES: ToolCategoryMeta[] = [
  {
    id: 'pdf-image',
    title: 'ابزارهای PDF و تصویر',
    shortTitle: 'PDF و تصویر',
    description: 'تبدیل، ادغام، جداسازی، فشرده‌سازی و ویرایش فایل‌ها مستقیم داخل مرورگر بدون آپلود روی سرور.',
  },
  {
    id: 'calculators',
    title: 'ابزارهای محاسباتی',
    shortTitle: 'محاسباتی',
    description: 'محاسبه‌گر وام و اقساط، درصد و تخفیف، شاخص توده بدنی و تبدیل تاریخ شمسی و میلادی.',
  },
  {
    id: 'converters',
    title: 'ابزارهای تبدیل واحد',
    shortTitle: 'تبدیل واحد',
    description: 'تبدیل سریع واحدهای طول، وزن، دما، مساحت، حجم، سرعت، داده و عدد به حروف فارسی.',
  },
  {
    id: 'text',
    title: 'ابزارهای متنی',
    shortTitle: 'متنی',
    description: 'تحلیل و شمارش کلمات، استانداردسازی نیم‌فاصله فارسی، فرمت JSON و تولید رمز عبور امن.',
  },
  {
    id: 'ai',
    title: 'ابزارهای هوش مصنوعی',
    shortTitle: 'هوش مصنوعی',
    description: 'خلاصه‌سازی، ویرایش و بازنویسی، ترجمه هوشمند و نگارش حرفه‌ای متن‌های فارسی.',
  },
];

export const TOOL_REGISTRY: ToolDefinition[] = [
  // PDF & Image
  {
    id: 'image-to-pdf',
    title: 'تبدیل تصویر به PDF',
    description: 'تبدیل چندین عکس JPG، PNG یا WebP به یک فایل PDF مرتب با امکان تغییر ترتیب و حاشیه.',
    category: 'pdf-image',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['pdf', 'عکس', 'تصویر', 'اسکن', 'تبدیل', 'jpg', 'png'],
    iconName: 'FileImage',
  },
  {
    id: 'merge-pdf',
    title: 'ادغام فایل‌های PDF',
    description: 'چسباندن چند فایل PDF به یک فایل واحد با امکان جابه‌جایی ترتیب و مشاهده تعداد صفحات.',
    category: 'pdf-image',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['pdf', 'ادغام', 'ترکیب', 'چسباندن', 'merge'],
    iconName: 'Files',
  },
  {
    id: 'split-pdf',
    title: 'جدا کردن صفحات PDF',
    description: 'استخراج بازه دلخواه از صفحات یک فایل PDF و چرخش صفحات انتخاب‌شده.',
    category: 'pdf-image',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['pdf', 'جدا کردن', 'استخراج', 'برش', 'split'],
    iconName: 'Scissors',
  },
  {
    id: 'pdf-to-image',
    title: 'تبدیل PDF به تصویر',
    description: 'تبدیل صفحات PDF به عکس‌های باکیفیت PNG یا JPG و دانلود تکی یا یکجا (ZIP).',
    category: 'pdf-image',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['pdf', 'تصویر', 'عکس', 'png', 'jpg', 'zip'],
    iconName: 'FileOutput',
  },
  {
    id: 'image-compressor',
    title: 'فشرده‌سازی و تغییر اندازه تصویر',
    description: 'کاهش حجم عکس‌ها با کنترل کیفیت و ابعاد، همراه با مقایسه دقیق حجم قبل و بعد.',
    category: 'pdf-image',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['فشرده', 'کاهش حجم', 'ریسایز', 'تصویر', 'عکس', 'webp', 'jpeg'],
    iconName: 'Minimize2',
  },
  {
    id: 'image-tools',
    title: 'ویرایش و تبدیل فرمت تصویر',
    description: 'چرخش، قرینه‌سازی، تنظیم روشنایی و کنتراست، سیاه‌وسفید و تبدیل فرمت بین PNG/JPG/WebP.',
    category: 'pdf-image',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['ویرایش', 'چرخش', 'فیلتر', 'تبدیل فرمت', 'تصویر', 'عکس'],
    iconName: 'SlidersHorizontal',
  },

  // Calculators
  {
    id: 'loan-calculator',
    title: 'محاسبه‌گر وام و اقساط',
    description: 'محاسبه قسط ماهانه، سود کل، مبلغ بازپرداخت و جدول کامل اقساط با امکان خروجی CSV.',
    category: 'calculators',
    modeLabel: 'محاسبه آنی',
    keywords: ['وام', 'قسط', 'سود', 'بانک', 'اقساط', 'تومان'],
    iconName: 'Landmark',
  },
  {
    id: 'percentage-calculator',
    title: 'محاسبه‌گر درصد و تخفیف',
    description: 'محاسبه سریع درصد از عدد، درصد تغییر، قیمت بعد از تخفیف و مالیات بر ارزش افزوده.',
    category: 'calculators',
    modeLabel: 'محاسبه آنی',
    keywords: ['درصد', 'تخفیف', 'مالیات', 'فروشگاه', 'ارزش افزوده'],
    iconName: 'Percent',
  },
  {
    id: 'bmi-calculator',
    title: 'محاسبه‌گر BMI و کالری روزانه',
    description: 'محاسبه شاخص توده بدنی، محدوده وزن ایده آل و میزان کالری مورد نیاز روزانه.',
    category: 'calculators',
    modeLabel: 'محاسبه آنی',
    keywords: ['bmi', 'وزن', 'قد', 'سلامت', 'کالری', 'رژیم'],
    iconName: 'HeartPulse',
  },
  {
    id: 'date-age-calculator',
    title: 'تبدیل تاریخ و محاسبه سن',
    description: 'تبدیل دقیق تاریخ شمسی به میلادی و برعکس، همراه با محاسبه سن دقیق و روز تولد بعدی.',
    category: 'calculators',
    modeLabel: 'محاسبه آنی',
    keywords: ['تاریخ', 'شمسی', 'میلادی', 'سن', 'تولد', 'تقویم'],
    iconName: 'Calendar',
  },

  // Converters
  {
    id: 'unit-converter',
    title: 'تبدیل واحدهای جامع',
    description: 'تبدیل طول، وزن، دما، مساحت، حجم، سرعت و حجم داده دیجیتال با نمایش هم‌زمان همه واحدها.',
    category: 'converters',
    modeLabel: 'محاسبه آنی',
    keywords: ['تبدیل واحد', 'متر', 'کیلوگرم', 'دما', 'مساحت', 'حجم', 'سرعت', 'بایت'],
    iconName: 'ArrowLeftRight',
  },
  {
    id: 'number-to-words',
    title: 'تبدیل عدد به حروف فارسی',
    description: 'تبدیل آنی مبالغ و اعداد به حروف رسمی فارسی برای چک و قرارداد، و تبدیل ارقام فارسی/انگلیسی.',
    category: 'converters',
    modeLabel: 'محاسبه آنی',
    keywords: ['عدد به حروف', 'تومان', 'ریال', 'چک', 'ارقام فارسی', 'فاکتور'],
    iconName: 'SpellCheck',
  },

  // Text
  {
    id: 'text-analyzer',
    title: 'شمارنده و تحلیلگر متن',
    description: 'شمارش کلمات، کاراکتر، جمله، پاراگراف، زمان مطالعه و فهرست پرتکرارترین کلمات.',
    category: 'text',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['شمارش', 'کلمه', 'کاراکتر', 'تحلیل متن', 'زمان مطالعه'],
    iconName: 'AlignRight',
  },
  {
    id: 'persian-text-cleaner',
    title: 'استانداردساز و پاک‌ساز متن فارسی',
    description: 'اصلاح ی و ک عربی، تنظیم نیم‌فاصله‌ها، تبدیل ارقام، حذف فاصله‌های اضافه و مرتب‌سازی خطوط.',
    category: 'text',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['نیم فاصله', 'ویرایش متن', 'پاکسازی', 'عربی به فارسی', 'مرتب سازی'],
    iconName: 'Hash',
  },
  {
    id: 'json-formatter',
    title: 'ابزارهای JSON، Base64 و URL',
    description: 'مرتب‌سازی و اعتبارسنجی JSON، فشرده‌سازی و کدگذاری/رمزگشایی UTF-8 برای Base64 و URL.',
    category: 'text',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['json', 'base64', 'url', 'برنامه نویسی', 'فرمت'],
    iconName: 'Braces',
  },
  {
    id: 'password-generator',
    title: 'تولیدکننده رمز عبور امن',
    description: 'ساخت رمزهای تصادفی و مقاوم با تنظیم طول و نوع کاراکترها در مرورگر شما.',
    category: 'text',
    modeLabel: 'پردازش در مرورگر',
    keywords: ['رمز عبور', 'پسورد', 'امنیت', 'password'],
    iconName: 'KeyRound',
  },

  // AI
  {
    id: 'ai-summarizer',
    title: 'خلاصه‌ساز هوشمند متن',
    description: 'تبدیل متن‌ها و مقاله‌های طولانی فارسی یا انگلیسی به خلاصه کوتاه، بولت‌پوینت یا گزارش اجرایی.',
    category: 'ai',
    modeLabel: 'هوش مصنوعی',
    keywords: ['هوش مصنوعی', 'خلاصه', 'مقاله', 'گزارش', 'ai'],
    iconName: 'FileText',
  },
  {
    id: 'ai-rewriter',
    title: 'ویرایشگر و بازنویس هوشمند',
    description: 'غلط‌گیری املایی، اصلاح نگارش و بازنویسی متن با لحن رسمی، صمیمی، بازاریابی یا خلاصه‌تر.',
    category: 'ai',
    modeLabel: 'هوش مصنوعی',
    keywords: ['هوش مصنوعی', 'بازنویسی', 'ویرایش', 'غلط گیر', 'لحن'],
    iconName: 'PenLine',
  },
  {
    id: 'ai-translator',
    title: 'مترجم هوشمند چندزبانه',
    description: 'ترجمه روان و طبیعی بین فارسی، انگلیسی، آلمانی، فرانسوی، عربی و ترکی با تنظیم لحن.',
    category: 'ai',
    modeLabel: 'هوش مصنوعی',
    keywords: ['ترجمه', 'مترجم', 'انگلیسی', 'فارسی', 'هوش مصنوعی'],
    iconName: 'Languages',
  },
  {
    id: 'ai-assistant',
    title: 'نگارش ایمیل، ایده و استخراج وظایف',
    description: 'تولید سریع ایمیل اداری، پاسخ حرفه‌ای، تیتر، توضیح ساده مفاهیم یا استخراج کارهای جلسه.',
    category: 'ai',
    modeLabel: 'هوش مصنوعی',
    keywords: ['ایمیل', 'ایده', 'تیتر', 'دستیار', 'وظایف', 'هوش مصنوعی'],
    iconName: 'MessageSquareText',
  },
];

export function getCategoryMeta(id: string): ToolCategoryMeta | undefined {
  return TOOL_CATEGORIES.find((c) => c.id === id);
}

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((t) => t.id === id);
}
