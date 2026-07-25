import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("کلید GEMINI_API_KEY یافت نشد. لطفاً آن را در بخش Secrets تنظیم کنید.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// 1. Analyze Niche & Generate Brand Blueprint
app.post("/api/ai/analyze-niche", async (req, res) => {
  try {
    const { questionnaire } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `شما یک استراتژیست ارشد تولید محتوا و بازاریابی شبکه‌های اجتماعی به زبان فارسی هستید. 
وظیفه شما تحلیل اطلاعات کاربر و ارائه یک شناسنامه برند کامل، انتخاب بهترین نیچ (Niche)، پرپوزال مخاطب هدف، ارزش پیشنهادی و ستون‌های محتوایی است.
پاسخ شما باید کاملاً به زبان فارسی روان، جذاب، کاربردی و دقیق باشد.
مهم: پاسخ را دقیقاً طبق ساختار JSON درخواست‌شده برگردانید.`;

    const userPrompt = `اطلاعات کاربر:
- مهارت‌ها و علاقه‌مندی‌ها: ${questionnaire.skills || "مشخص نشده"}
- مخاطب هدف مد نظر: ${questionnaire.targetAudience || "عموم مردم"}
- پلتفرم‌های اصلی: ${(questionnaire.platforms || []).join("، ")}
- هدف اصلی: ${questionnaire.primaryGoal || "برندسازی و کسب درآمد"}
- لحن محتوا: ${questionnaire.toneOfVoice || "صمیمی و حرفه‌ای"}
- زمان هفتگی: ${questionnaire.weeklyHours || 5} ساعت در هفته
- مدل درآمدزایی: ${questionnaire.monetizationModel || "فروش خدمات و محصولات"}
- توضیحات اضافی: ${questionnaire.additionalInfo || "ندارد"}

لطفاً بهترین نیچ، زیرنیچ، آواتار مخاطب هدف، ارزش پیشنهادی منحصربه‌فرد (UVP)، ۴ ستون اصلی محتوایی با درصد و مثال، پیشنهاد بیو برای پلتفرم‌ها، ایده‌های لید مگنت (جذب مخاطب و لید) و نکات درآمدزایی را استخراج و در قالب JSON برگردانید.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nicheName: { type: Type.STRING, description: "نام اصلی نیچ پیشنهادی" },
            subNiche: { type: Type.STRING, description: "زیرنیچ تخصصی" },
            audienceAvatar: { type: Type.STRING, description: "توصیف کامل آواتار و شخصیت مخاطب هدف" },
            valueProposition: { type: Type.STRING, description: "ارزش پیشنهادی منحصربه‌فرد (UVP)" },
            contentPillars: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "عنوان ستون محتوایی" },
                  percentage: { type: Type.INTEGER, description: "درصد سهم از کل محتوا" },
                  description: { type: Type.STRING, description: "توضیح این ستون" },
                  exampleTopics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "مثال‌هایی از موضوعات"
                  }
                },
                required: ["name", "percentage", "description", "exampleTopics"]
              }
            },
            suggestedBio: {
              type: Type.OBJECT,
              properties: {
                instagram: { type: Type.STRING },
                linkedin: { type: Type.STRING },
                telegram: { type: Type.STRING },
                youtube: { type: Type.STRING }
              }
            },
            leadMagnetIdeas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "ایده‌های جذاب برای جذب لید و فالوور راغب"
            },
            monetizationTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "راهکارهای عملی درآمدزایی از این نیچ"
            }
          },
          required: ["nicheName", "subNiche", "audienceAvatar", "valueProposition", "contentPillars", "leadMagnetIdeas", "monetizationTips"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, blueprint: parsed });
  } catch (error: any) {
    console.error("Error in analyze-niche:", error);
    res.status(500).json({ success: false, error: error.message || "خطا در تحلیل نیچ" });
  }
});

// 2. Generate Content Calendar
app.post("/api/ai/generate-calendar", async (req, res) => {
  try {
    const { blueprint, questionnaire, daysCount = 7 } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `شما کارشناس و برنامه‌ریز ارشد تقویم محتوایی شبکه‌های اجتماعی به زبان فارسی هستید.
شما باید یک تقویم محتوایی بسیار دقیق، متنوع و استاندارد برای ${daysCount} روز بسازید.
هر پست باید شامل:
- عنوان جذاب و ترند
- قلاب (Hook) ۳ ثانیه‌ای برای جذب سریع نگاه مخاطب
- سناریو یا متن کامل (برای ریلز/ویدیو: سناریو صحنه به صحنه یا جملات کلیدی؛ برای اسلایدی: متن هر اسلاید؛ برای پست ساده: متن اصلی)
- پیشنهاد لید مگنت و CTA (دعوت به عمل برای کامنت کلمه کلیدی یا ارسال دایرکت یا لینک)
- کاپشن کامل با ساختار استاندارد فارسی
- هشتگ‌های تخصصی و پرکاربرد فارسی
- توصیف تصویر/کاور/صحنه برای ساخت بصری
- بهترین زمان انتشار
- نام ستون محتوایی مرتبط
- نکته طلايي برای افزایش تعامل (Engagement Tip)

پاسخ را به صورت JSON معتبر ارائه دهید.`;

    const userPrompt = `نیچ برند: ${blueprint.nicheName} (${blueprint.subNiche})
ارزش پیشنهادی: ${blueprint.valueProposition}
مخاطب هدف: ${blueprint.audienceAvatar}
پلتفرم‌ها: ${(questionnaire.platforms || ["اینستاگرام"]).join("، ")}
لحن: ${questionnaire.toneOfVoice || "صمیمی و کاربردی"}
ستون‌های محتوایی: ${(blueprint.contentPillars || []).map((p: any) => `${p.name} (${p.percentage}%)`).join("، ")}

لطفاً یک تقویم محتوایی ${daysCount} روزه کامل تولید کنید. توزیع روزها و فرمت‌ها (ریلز، اسلایدی، استوری، پست متنی) متناسب با پلتفرم‌های منتخب باشد.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            posts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.INTEGER },
                  platform: { type: Type.STRING },
                  format: { type: Type.STRING },
                  title: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  mainScriptOrSlides: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "سناریوی ویدیو یا متن اسلاید به اسلاید یا پاراگراف‌های اصلی"
                  },
                  callToAction: { type: Type.STRING },
                  leadHook: { type: Type.STRING, description: "پیشنهاد جذب لید مثل ارسال فایل یا کلمه کلیدی در دایرکت" },
                  caption: { type: Type.STRING },
                  hashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  visualPrompt: { type: Type.STRING },
                  bestPostingTime: { type: Type.STRING },
                  pillarName: { type: Type.STRING },
                  engagementTips: { type: Type.STRING }
                },
                required: [
                  "dayNumber", "platform", "format", "title", "hook",
                  "mainScriptOrSlides", "callToAction", "leadHook", "caption",
                  "hashtags", "visualPrompt", "bestPostingTime", "pillarName"
                ]
              }
            }
          },
          required: ["posts"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, posts: parsed.posts || [] });
  } catch (error: any) {
    console.error("Error in generate-calendar:", error);
    res.status(500).json({ success: false, error: error.message || "خطا در ساخت تقویم محتوایی" });
  }
});

// 3. Generate Viral Ideas
app.post("/api/ai/generate-ideas", async (req, res) => {
  try {
    const { nicheName, platform, count = 5 } = req.body;
    const ai = getGeminiClient();

    const prompt = `شما ایده‌پرداز متخصص شبکه اجتماعی ${platform || "اینستاگرام"} در نیچ "${nicheName || "عمومی"}" هستید.
لطفاً ${count} ایده محتوایی ویروسی و جذاب همراه با قلاب (Hook) عالی و توصیف کوتاه برای تولید محتوا ارائه دهید.
پاسخ کاملاً فارسی و در قالب JSON باشد.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  description: { type: Type.STRING },
                  hook: { type: Type.STRING },
                  targetPlatform: { type: Type.STRING }
                },
                required: ["title", "category", "description", "hook", "targetPlatform"]
              }
            }
          },
          required: ["ideas"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, ideas: parsed.ideas || [] });
  } catch (error: any) {
    console.error("Error in generate-ideas:", error);
    res.status(500).json({ success: false, error: error.message || "خطا در ساخت ایده" });
  }
});

// 4. Interactive Chat Assistant for Content refinement
app.post("/api/ai/chat-assistant", async (req, res) => {
  try {
    const { messages, context } = req.body;
    const ai = getGeminiClient();

    const systemInstruction = `شما دستیار هوشمند و مشاور اختصاصی تولید محتوای شبکه‌های اجتماعی به زبان فارسی هستید.
لحن شما صمیمی، انگیزه بخش، کاملاً حرفه‌ای و کاربردی است.
شما به کاربر کمک می‌کنید نیچ خود را دقیق‌تر کند، قلاب‌های پست‌ها را جذاب‌تر بنویسد، استراتژی فروش و جذب لید (Lead) بسازد، یا ایرادات محتوای فعلی را برطرف کند.
اطلاعات زمینه کاربر:
- نیچ: ${context?.niche || "نامشخص"}
- مخاطب target: ${context?.audience || "نامشخص"}
- هدف: ${context?.goal || "نامشخص"}

پاسخ‌ها را با فرمت‌بندی زیبا، استفاده از ایموجی‌های مناسب و پاراگراف‌های خوانا ارائه دهید.`;

    const chatMessages = (messages || []).map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text }]
    }));

    // If chatMessages is empty, provide default text
    if (chatMessages.length === 0) {
      return res.json({ success: true, text: "سلام! من دستیار اختصاصی تولید محتوای شما هستم. چطور می‌توانم کمکتان کنم؟" });
    }

    const lastUserMessage = chatMessages[chatMessages.length - 1].parts[0].text;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: lastUserMessage,
      config: {
        systemInstruction
      }
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error("Error in chat-assistant:", error);
    res.status(500).json({ success: false, error: error.message || "خطا در پاسخ‌دهی چت" });
  }
});

// Single Post Expander/Refiner
app.post("/api/ai/expand-post", async (req, res) => {
  try {
    const { topic, platform, format, niche } = req.body;
    const ai = getGeminiClient();

    const prompt = `یک پست کامل برای موضوع "${topic}" در پلتفرم "${platform || "اینستاگرام"}" و فرمت "${format || "ریلز"}" برای نیچ "${niche || "کسب‌وکار"}" طراحی کن.
پاسخ شامل:
- title: عنوان
- hook: قلاب اولیه ۳ ثانیه‌ای
- mainScriptOrSlides: لیست سناریو/اسلایدها (حداقل ۴ مورد)
- callToAction: دعوت به عمل اصلی
- leadHook: پیشنهاد لید مگنت (مثلا: "کلمه X رو کامنت کن تا لایو/کتابچه برات ارسال بشه")
- caption: کاپشن کامل و حرفه‌ای با ایموجی
- hashtags: لیست ۱۰ هشتگ پربازدید فارسی
- visualPrompt: راهنمای ضبط/ساخت تصویر
- bestPostingTime: پیشنهاد زمان انتشار
- engagementTips: راهکار افزایش کامنت و سیو
به صورت JSON برگردان.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            hook: { type: Type.STRING },
            mainScriptOrSlides: { type: Type.ARRAY, items: { type: Type.STRING } },
            callToAction: { type: Type.STRING },
            leadHook: { type: Type.STRING },
            caption: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            visualPrompt: { type: Type.STRING },
            bestPostingTime: { type: Type.STRING },
            engagementTips: { type: Type.STRING }
          },
          required: ["title", "hook", "mainScriptOrSlides", "callToAction", "leadHook", "caption", "hashtags", "visualPrompt", "bestPostingTime"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, post: parsed });
  } catch (error: any) {
    console.error("Error in expand-post:", error);
    res.status(500).json({ success: false, error: error.message || "خطا در توسعه پست" });
  }
});

// Vite middleware / Static server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
