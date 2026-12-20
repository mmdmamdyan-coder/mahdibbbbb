import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  Home,
  Menu,
  Moon,
  Search,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { ToolIcon } from './components/ToolIcon';
import { AdsBanner } from './components/AdsBanner';
import { getCategoryMeta, getToolById, TOOL_CATEGORIES, TOOL_REGISTRY } from './data/toolRegistry';
import type { ToolCategoryId, ToolDefinition } from './types/tools';
import { formatFaNumber } from './utils/persian';

// Tool components
import { ImageToPdfTool } from './tools/pdf-image/ImageToPdfTool';
import { MergePdfTool } from './tools/pdf-image/MergePdfTool';
import { SplitPdfTool } from './tools/pdf-image/SplitPdfTool';
import { PdfToImageTool } from './tools/pdf-image/PdfToImageTool';
import { ImageCompressorTool } from './tools/pdf-image/ImageCompressorTool';
import { ImageToolsTool } from './tools/pdf-image/ImageToolsTool';
import { LoanCalculatorTool } from './tools/calculators/LoanCalculatorTool';
import { PercentageCalculatorTool } from './tools/calculators/PercentageCalculatorTool';
import { BmiCalculatorTool } from './tools/calculators/BmiCalculatorTool';
import { DateAgeCalculatorTool } from './tools/calculators/DateAgeCalculatorTool';
import { UnitConverterTool } from './tools/converters/UnitConverterTool';
import { NumberToWordsTool } from './tools/converters/NumberToWordsTool';
import { TextAnalyzerTool } from './tools/text/TextAnalyzerTool';
import { PersianTextCleanerTool } from './tools/text/PersianTextCleanerTool';
import { JsonFormatterTool } from './tools/text/JsonFormatterTool';
import { PasswordGeneratorTool } from './tools/text/PasswordGeneratorTool';
import { AiWorkspaceTool } from './tools/ai/AiWorkspaceTool';

const FAVORITES_KEY = 'abzarkhaneh_favorites_v1';
const RECENTS_KEY = 'abzarkhaneh_recents_v1';
const THEME_KEY = 'abzarkhaneh_theme_v1';

function readStoredList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function renderActiveTool(toolId: string) {
  switch (toolId) {
    case 'image-to-pdf':
      return <ImageToPdfTool />;
    case 'merge-pdf':
      return <MergePdfTool />;
    case 'split-pdf':
      return <SplitPdfTool />;
    case 'pdf-to-image':
      return <PdfToImageTool />;
    case 'image-compressor':
      return <ImageCompressorTool />;
    case 'image-tools':
      return <ImageToolsTool />;
    case 'loan-calculator':
      return <LoanCalculatorTool />;
    case 'percentage-calculator':
      return <PercentageCalculatorTool />;
    case 'bmi-calculator':
      return <BmiCalculatorTool />;
    case 'date-age-calculator':
      return <DateAgeCalculatorTool />;
    case 'unit-converter':
      return <UnitConverterTool />;
    case 'number-to-words':
      return <NumberToWordsTool />;
    case 'text-analyzer':
      return <TextAnalyzerTool />;
    case 'persian-text-cleaner':
      return <PersianTextCleanerTool />;
    case 'json-formatter':
      return <JsonFormatterTool />;
    case 'password-generator':
      return <PasswordGeneratorTool />;
    case 'ai-summarizer':
      return <AiWorkspaceTool kind="summarize" />;
    case 'ai-rewriter':
      return <AiWorkspaceTool kind="rewrite" />;
    case 'ai-translator':
      return <AiWorkspaceTool kind="translate" />;
    case 'ai-assistant':
      return <AiWorkspaceTool kind="assistant" />;
    default:
      return null;
  }
}

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryId>('all');
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() => readStoredList(FAVORITES_KEY));
  const [recents, setRecents] = useState<string[]>(() => readStoredList(RECENTS_KEY));

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore storage quota errors
    }
  }, [dark]);

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const openTool = (toolId: string) => {
    setActiveToolId(toolId);
    setMobileMenuOpen(false);
    setRecents((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 4);
      try {
        localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goCategory = (category: ToolCategoryId) => {
    setSelectedCategory(category);
    setActiveToolId(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOL_REGISTRY.filter((tool) => {
      if (selectedCategory === 'favorites' && !favorites.includes(tool.id)) return false;
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'favorites' &&
        tool.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery, favorites]);

  const activeTool = activeToolId ? getToolById(activeToolId) : undefined;
  const activeCategoryMeta = activeTool
    ? getCategoryMeta(activeTool.category)
    : selectedCategory !== 'all' && selectedCategory !== 'favorites'
      ? getCategoryMeta(selectedCategory)
      : undefined;

  const recentTools = useMemo(
    () => recents.map((id) => getToolById(id)).filter((t): t is ToolDefinition => Boolean(t)),
    [recents]
  );

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            goCategory('all');
          }}
          className="flex items-center gap-2.5 text-slate-900 whitespace-nowrap shrink-0 cursor-pointer dark:text-white"
        >
          <svg
            viewBox="0 0 28 28"
            className="h-7 w-7 shrink-0 text-blue-700 dark:text-blue-400"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="24" height="24" rx="7" fill="currentColor" />
            <rect x="8" y="8" width="5" height="5" rx="1.2" fill="white" />
            <rect x="15" y="8" width="5" height="5" rx="1.2" fill="white" fillOpacity="0.85" />
            <rect x="8" y="15" width="5" height="5" rx="1.2" fill="white" fillOpacity="0.85" />
            <rect x="15" y="15" width="5" height="5" rx="1.2" fill="white" />
          </svg>
          <span className="text-lg font-bold tracking-tight">ابزارخانه</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="بستن منو"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3">
        <label className="relative block">
          <Search
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeToolId) setActiveToolId(null);
            }}
            placeholder="جستجوی ابزار..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500"
          />
        </label>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="دسته‌بندی ابزارها">
        <button
          type="button"
          onClick={() => goCategory('all')}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap cursor-pointer ${
            !activeToolId && selectedCategory === 'all'
              ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
              : 'font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>همه ابزارها</span>
          </span>
          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {formatFaNumber(TOOL_REGISTRY.length)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => goCategory('favorites')}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap cursor-pointer ${
            !activeToolId && selectedCategory === 'favorites'
              ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
              : 'font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>علاقه‌مندی‌ها</span>
          </span>
          <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {formatFaNumber(favorites.length)}
          </span>
        </button>

        <div className="pt-4 pb-1.5 px-3 text-xs font-medium text-slate-400 dark:text-slate-500">
          دسته‌بندی‌ها
        </div>

        {TOOL_CATEGORIES.map((cat) => {
          const count = TOOL_REGISTRY.filter((t) => t.category === cat.id).length;
          const isActive =
            (!activeToolId && selectedCategory === cat.id) || activeTool?.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => goCategory(cat.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <span>{cat.shortTitle}</span>
              <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {formatFaNumber(count)}
              </span>
            </button>
          );
        })}

        {activeCategoryMeta && (
          <div className="pt-4">
            <div className="px-3 pb-1.5 text-xs font-medium text-slate-400 dark:text-slate-500">
              ابزارهای {activeCategoryMeta.shortTitle}
            </div>
            <div className="space-y-0.5">
              {TOOL_REGISTRY.filter((t) => t.category === activeCategoryMeta.id).map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => openTool(tool.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-right text-xs transition-colors cursor-pointer ${
                    activeToolId === tool.id
                      ? 'bg-slate-200/80 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <ToolIcon name={tool.iconName} className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  <span className="truncate">{tool.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        استفاده رایگان و بدون نیاز به نصب
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F8FA] text-slate-900 dark:bg-[#0B1117] dark:text-slate-100">
      {/* Desktop Sidebar (right side in RTL) */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 lg:border-l lg:border-slate-200 lg:bg-white dark:lg:border-slate-800 dark:lg:bg-[#0F1620]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 right-0 z-10 w-72 max-w-[85vw] border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0F1620]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 dark:border-slate-800 dark:bg-[#0F1620]/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منو"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="مسیر صفحه" className="flex min-w-0 items-center gap-1.5 text-sm">
              <button
                type="button"
                onClick={() => goCategory('all')}
                className="text-slate-500 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer dark:text-slate-400 dark:hover:text-white"
              >
                ابزارخانه
              </button>
              {activeCategoryMeta && (
                <>
                  <ChevronLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => goCategory(activeCategoryMeta.id)}
                    className={`whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTool
                        ? 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        : 'font-semibold text-slate-900 dark:text-white'
                    }`}
                  >
                    {activeCategoryMeta.shortTitle}
                  </button>
                </>
              )}
              {!activeTool && selectedCategory === 'favorites' && (
                <>
                  <ChevronLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0 dark:text-white">
                    علاقه‌مندی‌ها
                  </span>
                </>
              )}
              {activeTool && (
                <>
                  <ChevronLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="truncate font-semibold text-slate-900 dark:text-white">
                    {activeTool.title}
                  </span>
                </>
              )}
            </nav>
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{dark ? 'حالت روشن' : 'حالت تاریک'}</span>
          </button>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
          {activeTool ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={() => setActiveToolId(null)}
                      className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline cursor-pointer dark:text-blue-400"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>بازگشت به فهرست ابزارها</span>
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>{getCategoryMeta(activeTool.category)?.shortTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTool.modeLabel}</span>
                  </div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                    {activeTool.title}
                  </h1>
                  <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {activeTool.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavorite(activeTool.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    favorites.includes(activeTool.id)
                      ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${favorites.includes(activeTool.id) ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{favorites.includes(activeTool.id) ? 'ذخیره‌شده' : 'افزودن به علاقه‌مندی‌ها'}</span>
                </button>
              </div>

              <AdsBanner placement="tools" />

              <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#0F1620]">
                {renderActiveTool(activeTool.id)}
              </section>
            </div>
          ) : (
            <div className="space-y-6 sm:space-y-8">
              {/* Overview Header */}
              <section className="space-y-5">
                <div className="max-w-2xl space-y-2.5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    جعبه‌ابزار هوشمند فارسی · {formatFaNumber(TOOL_REGISTRY.length)} ابزار کاربردی در ۵ دسته
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance] dark:text-white">
                    {activeCategoryMeta
                      ? activeCategoryMeta.title
                      : selectedCategory === 'favorites'
                        ? 'ابزارهای نشان‌شده شما'
                        : 'کارهای روزمره‌تان را سریع و بدون نصب برنامه انجام دهید'}
                  </h1>
                  <p className="text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-400">
                    {activeCategoryMeta
                      ? activeCategoryMeta.description
                      : selectedCategory === 'favorites'
                        ? 'ابزارهایی که برای دسترسی سریع‌تر نشان کرده‌اید.'
                        : 'مجموعه‌ای منظم از ابزارهای PDF و تصویر، محاسباتی، تبدیل واحد، ویرایش متن و هوش مصنوعی — مستقیم داخل مرورگر شما.'}
                  </p>
                </div>

                {/* Search + Segmented Category Tabs */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:bg-slate-800/80">
                    {[
                      { id: 'all' as const, label: 'همه' },
                      ...TOOL_CATEGORIES.map((c) => ({ id: c.id, label: c.shortTitle })),
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedCategory(tab.id)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedCategory === tab.id
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0F1620] dark:text-white'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <label className="relative block md:w-72">
                    <Search
                      className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="مثلاً: وام، PDF، نیم‌فاصله..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 dark:border-slate-700 dark:bg-[#0F1620] dark:text-slate-100"
                    />
                  </label>
                </div>
              </section>

              <AdsBanner />

              {/* Recent tools (only on All view without search) */}
              {selectedCategory === 'all' && !searchQuery.trim() && recentTools.length > 0 && (
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    اخیراً استفاده‌شده
                  </h2>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {recentTools.map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => openTool(tool.id)}
                        className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-right transition-colors hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer dark:border-slate-800 dark:bg-[#0F1620] dark:hover:border-blue-700/70"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-blue-700 dark:bg-slate-800 dark:text-blue-400">
                          <ToolIcon name={tool.iconName} className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {tool.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Tool Grid */}
              <section className="space-y-4">
                {filteredTools.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-[#0F1620]">
                    <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {selectedCategory === 'favorites'
                        ? 'هنوز ابزاری را به علاقه‌مندی‌ها اضافه نکرده‌اید'
                        : 'ابزاری با این عبارت پیدا نشد'}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                      {selectedCategory === 'favorites'
                        ? 'روی آیکون ستاره کنار هر ابزار بزنید تا همیشه اینجا در دسترس باشد.'
                        : 'عبارت جستجو را تغییر دهید یا فیلتر دسته‌بندی را روی «همه» بگذارید.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="mt-4 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      نمایش همه ابزارها
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                    {filteredTools.map((tool) => {
                      const cat = getCategoryMeta(tool.category);
                      const isFav = favorites.includes(tool.id);
                      return (
                        <article
                          key={tool.id}
                          className="group relative flex min-w-0 flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 sm:p-5 transition-colors hover:border-blue-400/80 dark:border-slate-800 dark:bg-[#0F1620] dark:hover:border-blue-500/70"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-blue-700 transition-colors group-hover:bg-blue-50 dark:bg-slate-800 dark:text-blue-400 dark:group-hover:bg-blue-950/60">
                                <ToolIcon name={tool.iconName} className="h-5 w-5" />
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleFavorite(tool.id)}
                                aria-label={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                                className={`relative z-10 rounded-lg p-1.5 transition-colors cursor-pointer ${
                                  isFav
                                    ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                                }`}
                              >
                                <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                              </button>
                            </div>

                            <div className="space-y-1.5">
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                <span>{cat?.shortTitle}</span>
                                <span aria-hidden="true" className="mx-1.5">·</span>
                                <span>{tool.modeLabel}</span>
                              </p>
                              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                <button
                                  type="button"
                                  onClick={() => openTool(tool.id)}
                                  className="text-right after:absolute after:inset-0 focus:outline-none cursor-pointer"
                                >
                                  {tool.title}
                                </button>
                              </h3>
                              <p className="text-xs leading-5 sm:text-sm sm:leading-6 text-slate-600 dark:text-slate-400">
                                {tool.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400">
                            <span>باز کردن ابزار</span>
                            <ChevronLeft
                              className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
                              aria-hidden="true"
                            />
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white/70 px-4 py-5 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#0F1620]/60">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>ابزارخانه — جعبه‌ابزار هوشمند فارسی</span>
            <span>فایل‌های PDF و تصویر مستقیماً داخل مرورگر شما پردازش می‌شوند.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
