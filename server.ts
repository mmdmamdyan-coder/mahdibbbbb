import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface AiRequestBody {
  task?: string;
  text?: string;
  options?: {
    style?: string;
    tone?: string;
    sourceLang?: string;
    targetLang?: string;
    length?: string;
    template?: string;
  };
}

function buildInstructionAndInput(body: AiRequestBody): {
  systemInstruction: string;
  userInput: string;
} {
  const task = typeof body.task === 'string' ? body.task : 'assistant';
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const options = body.options ?? {};

  if (!text) {
    throw new Error('متن ورودی نباید خالی باشد.');
  }
  if (text.length > 25000) {
    throw new Error('طول متن از حد مجاز (۲۵ هزار کاراکتر) بیشتر است.');
  }

  switch (task) {
    case 'summarize': {
      const styleMap: Record<string, string> = {
        short: 'یک خلاصه کوتاه و دقیق در یک پاراگراف روان (۳ تا ۴ جمله) بنویس.',
        bullets: 'نکات کلیدی متن را در قالب فهرست بولت‌پوینت واضح، کوتاه و دسته‌بندی‌شده بنویس.',
        executive: 'یک خلاصه اجرایی و مدیریتی شامل پیام اصلی، یافته‌های مهم و جمع‌بندی عملی ارائه بده.',
        simple: 'محتوای متن را به زبان بسیار ساده و قابل فهم برای عموم خلاصه و بازتوضیح کن.',
      };
      const styleInstruction = styleMap[options.style ?? 'bullets'] ?? styleMap.bullets;
      return {
        systemInstruction:
          'تو یک دستیار متخصص خلاصه‌سازی و تحلیل متن به زبان فارسی معیار هستی. ' +
          'بدون اضافه کردن مقدمه بی‌مورد یا اطلاعات خارج از متن، فقط پاسخ نهایی را به فارسی دقیق و خوانا برگردان. ' +
          styleInstruction,
        userInput: `متن برای خلاصه‌سازی:\n\n${text}`,
      };
    }

    case 'rewrite': {
      const toneMap: Record<string, string> = {
        formal: 'متن را به لحن رسمی، اداری و مؤدبانه بازنویسی کن.',
        casual: 'متن را به لحن صمیمی، روان و محاوره‌ای استاندارد بازنویسی کن.',
        marketing: 'متن را با لحن حرفه‌ای، جذاب و متقاعدکننده برای معرفی یا بازاریابی بازنویسی کن.',
        proofread: 'فقط غلط‌های املایی، نگارشی، نیم‌فاصله‌ها و ایرادات جمله‌بندی را اصلاح کن و لحن و ساختار اصلی را حفظ کن.',
        concise: 'متن را کوتاه‌تر، شفاف‌تر و بدون حشو بازنویسی کن به‌طوری که هیچ نکته مهمی حذف نشود.',
        expand: 'متن را با حفظ پیام اصلی، کامل‌تر، حرفه‌ای‌تر و با ساختار پاراگراف‌بندی مناسب بسط بده.',
      };
      const toneInstruction = toneMap[options.tone ?? 'proofread'] ?? toneMap.proofread;
      return {
        systemInstruction:
          'تو ویراستار ارشد زبان فارسی هستی. نیم‌فاصله‌ها (‌) و نشانه‌گذاری فارسی را دقیق رعایت کن. ' +
          'فقط متن ویرایش‌شده یا بازنویسی‌شده نهایی را برگردان و از توضیح اضافی قبل و بعد از آن خودداری کن. ' +
          toneInstruction,
        userInput: text,
      };
    }

    case 'translate': {
      const sourceLang = options.sourceLang ?? 'تشخیص خودکار';
      const targetLang = options.targetLang ?? 'انگلیسی';
      const toneMap: Record<string, string> = {
        natural: 'لحن ترجمه باید طبیعی، روان و وفادار به مفهوم بومی زبان مقصد باشد.',
        formal: 'لحن ترجمه باید رسمی، تخصصی و دقیق باشد.',
        simple: 'لحن ترجمه باید ساده، شفاف و مناسب استفاده روزمره باشد.',
      };
      const toneInstruction = toneMap[options.tone ?? 'natural'] ?? toneMap.natural;
      return {
        systemInstruction:
          `تو مترجم حرفه‌ای هستی. متن کاربر را از «${sourceLang}» به «${targetLang}» ترجمه کن. ` +
          toneInstruction +
          ' اگر زبان مقصد فارسی است، اصول نگارش و نیم‌فاصله فارسی را دقیق رعایت کن. فقط ترجمه نهایی را بنویس.',
        userInput: text,
      };
    }

    case 'assistant':
    default: {
      const templateMap: Record<string, string> = {
        email: 'بر اساس توضیحات کاربر، یک ایمیل حرفه‌ای و استاندارد به فارسی شامل موضوع (Subject)، سلام، متن اصلی و امضا بنویس.',
        reply: 'بر اساس پیام یا موقعیت کاربر، یک پاسخ محترمانه، حرفه‌ای و کاربردی به زبان فارسی بنویس.',
        headlines: 'بر اساس موضوع کاربر، ۷ تیتر و عنوان خلاقانه، شفاف و حرفه‌ای به زبان فارسی پیشنهاد بده.',
        explain: 'مفهوم یا سؤال کاربر را با مثال عملی و به زبان ساده و دقیق فارسی توضیح بده.',
        tasks: 'از متن یا گزارش ارائه‌شده، فهرست وظایف و اقدام‌های قابل اجرا (Action Items) را همراه با اولویت یا مسئول (اگر ذکر شده) استخراج کن.',
        free: 'به درخواست کاربر با دقت، صداقت و به زبان فارسی معیار و خوش‌ساخت پاسخ بده.',
      };
      const templateInstruction = templateMap[options.template ?? 'free'] ?? templateMap.free;
      return {
        systemInstruction:
          'تو یک دستیار هوشمند فارسی‌زبان هستی. پاسخ‌ها باید کاربردی، دقیق، منظم و با رعایت نیم‌فاصله و نگارش صحیح فارسی باشند. ' +
          templateInstruction,
        userInput: text,
      };
    }
  }
}

async function callGeminiWithRetry(systemInstruction: string, userInput: string) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userInput,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });
      return interaction.output_text ?? '';
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient = msg.includes('503') || msg.includes('500') || msg.includes('ECONNRESET');
      if (!isTransient || attempt === 1) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }
  throw lastError;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/run', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'کلید دسترسی سرویس هوش مصنوعی تنظیم نشده است. لطفاً کلید GEMINI_API_KEY را در بخش تنظیمات محیط بررسی کنید.',
        });
        return;
      }

      const { systemInstruction, userInput } = buildInstructionAndInput(req.body ?? {});
      const output = await callGeminiWithRetry(systemInstruction, userInput);

      if (!output.trim()) {
        res.status(502).json({
          error: 'پاسخی از سرویس هوش مصنوعی دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
        return;
      }

      res.json({ result: output });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'خطا در ارتباط با سرویس هوش مصنوعی.';
      const status =
        message.includes('متن ورودی') || message.includes('طول متن')
          ? 400
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
              ? 403
              : 500;

      let userMessage = message;
      if (status === 429) {
        userMessage =
          'سقف استفاده موقت از سرویس هوش مصنوعی تکمیل شده است. لطفاً چند لحظه بعد دوباره تلاش کنید.';
      } else if (status === 403) {
        userMessage =
          'دسترسی به سرویس هوش مصنوعی تأیید نشد. لطفاً تنظیمات کلید API را در پنل Secrets بررسی کنید.';
      }

      res.status(status).json({ error: userMessage });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
