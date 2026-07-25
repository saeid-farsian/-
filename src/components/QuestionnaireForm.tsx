import React, { useState } from 'react';
import { 
  Sparkles, 
  Target, 
  Clock, 
  DollarSign, 
  MessageSquare, 
  Users, 
  Share2, 
  HelpCircle,
  Wand2,
  Check
} from 'lucide-react';
import { QuestionnaireState, SocialPlatform, NicheBlueprint } from '../types';

interface QuestionnaireFormProps {
  initialData: QuestionnaireState;
  onSaveBlueprint: (questionnaire: QuestionnaireState, blueprint: NicheBlueprint) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

const AVAILABLE_PLATFORMS: { id: SocialPlatform; name: string; icon: string; color: string }[] = [
  { id: 'Instagram', name: 'اینستاگرام', icon: '📸', color: 'border-pink-500/40 bg-pink-500/10 text-pink-300' },
  { id: 'LinkedIn', name: 'لینکدین', icon: '💼', color: 'border-sky-500/40 bg-sky-500/10 text-sky-300' },
  { id: 'YouTube', name: 'یوتیوب', icon: '▶️', color: 'border-red-500/40 bg-red-500/10 text-red-300' },
  { id: 'Telegram', name: 'تلگرام', icon: '✈️', color: 'border-blue-500/40 bg-blue-500/10 text-blue-300' },
  { id: 'Twitter', name: 'توییتر / ایکس', icon: '𝕏', color: 'border-slate-500/40 bg-slate-500/10 text-slate-300' },
  { id: 'TikTok', name: 'تیک‌تاک', icon: '🎵', color: 'border-purple-500/40 bg-purple-500/10 text-purple-300' },
];

const TONE_OPTIONS = [
  'صمیمی، دوستانه و خودمانی',
  'تخصصی، علمی و آکادمیک',
  'انگیزشی، پرانرژی و الهام‌بخش',
  'رسمی، فاخر و محترمانه',
  'طنز، سرگرم‌کننده و منتقدانه',
  'آموزشی کاربردی و ساده‌سازی شده'
];

const GOAL_OPTIONS = [
  'جذب لید و فروش دوره / محصولات',
  'افزایش فالوور و برندسازی شخصی (Personal Brand)',
  'گرفتن پروژه و مشتری فریلنسری',
  'معرفی کسب‌وکار محلی و خدمات حضوری',
  'آموزش رایگان و ساخت جامعه مخاطبین (Community)'
];

export const QuestionnaireForm: React.FC<QuestionnaireFormProps> = ({
  initialData,
  onSaveBlueprint,
  isLoading,
  setIsLoading
}) => {
  const [formData, setFormData] = useState<QuestionnaireState>(initialData);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const togglePlatform = (platform: SocialPlatform) => {
    setFormData((prev) => {
      const exists = prev.platforms.includes(platform);
      if (exists) {
        return { ...prev, platforms: prev.platforms.filter((p) => p !== platform) };
      } else {
        return { ...prev, platforms: [...prev.platforms, platform] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.skills.trim()) {
      setErrorMsg('لطفاً مهارت‌ها یا موضوعات علاقه‌مندی خود را وارد کنید.');
      return;
    }
    if (formData.platforms.length === 0) {
      setErrorMsg('لطفاً حداقل یک شبکه اجتماعی برای فعالیت انتخاب کنید.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/analyze-niche', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionnaire: formData })
      });

      const data = await res.json();
      if (data.success && data.blueprint) {
        onSaveBlueprint(formData, data.blueprint);
      } else {
        setErrorMsg(data.error || 'خطا در تحلیل نیچ، لطفاً مجدداً تلاش کنید.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('خطا در برقراری ارتباط با سرور. کلید API را بررسی کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 px-4">
      
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 p-8 text-right shadow-2xl">
        <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -ml-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>گام ۱: کشف هوش هوشمند نیچ و هویت محتوایی</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            کدام نیچ و استراتژی محتوایی مناسب شماست؟
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            با پاسخ به چند سوال هوشمندانه، ایجنت هوش مصنوعی پرپوزال کامل برند، ستون‌های محتوایی و ایده‌های جذب لید (Lead Magnet) شما را آماده می‌کند.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-medium text-right">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Interactive Form */}
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* 1. Skills & Interests */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-right">
          <label className="flex items-center gap-2 text-base font-bold text-slate-100">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <span>۱. مهارت‌ها، تخصص یا موضوعات مورد علاقه شما چیست؟</span>
          </label>
          <p className="text-xs text-slate-400">
            مثال: برنامه‌نویسی پایتون، هوش مصنوعی، مشاوره املاک، دیجیتال مارکتینگ، فتوشاپ، زبان انگلیسی، مربیگری فیتنس...
          </p>
          <textarea
            rows={3}
            value={formData.skills}
            onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
            placeholder="مهارت‌ها و علاقه‌مندی‌های خود را به تفکیک بنویسید..."
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 transition-colors"
          />
        </div>

        {/* 2. Target Audience */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-right">
          <label className="flex items-center gap-2 text-base font-bold text-slate-100">
            <Users className="w-5 h-5 text-indigo-400" />
            <span>۲. مخاطب هدف مد نظر شما کیست؟ (پرسونا)</span>
          </label>
          <p className="text-xs text-slate-400">
            مثال: دانشجویانی که قصد اپلای دارند، صاحبان خرد کسب‌وکار، خانم‌های خانه‌دار، کدنویس‌های تازه‌کار...
          </p>
          <input
            type="text"
            value={formData.targetAudience}
            onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
            placeholder="مخاطب اصلی خود را توصیف کنید..."
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* 3. Primary Platforms */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 text-right">
          <label className="flex items-center gap-2 text-base font-bold text-slate-100">
            <Share2 className="w-5 h-5 text-pink-400" />
            <span>۳. در کدام شبکه‌های اجتماعی قصد فعالیت دارید؟</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {AVAILABLE_PLATFORMS.map((platform) => {
              const isSelected = formData.platforms.includes(platform.id);
              return (
                <button
                  type="button"
                  key={platform.id}
                  onClick={() => togglePlatform(platform.id)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                    isSelected
                      ? `${platform.color} border-current shadow-lg`
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{platform.icon}</span>
                    <span>{platform.name}</span>
                  </span>
                  {isSelected && <Check className="w-4 h-4" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Main Goal & Tone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Main Goal */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-right">
            <label className="flex items-center gap-2 text-base font-bold text-slate-100">
              <Target className="w-5 h-5 text-emerald-400" />
              <span>۴. هدف اصلی تولید محتوا</span>
            </label>
            <select
              value={formData.primaryGoal}
              onChange={(e) => setFormData({ ...formData, primaryGoal: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            >
              {GOAL_OPTIONS.map((goal) => (
                <option key={goal} value={goal}>
                  {goal}
                </option>
              ))}
            </select>
          </div>

          {/* Tone of voice */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-right">
            <label className="flex items-center gap-2 text-base font-bold text-slate-100">
              <MessageSquare className="w-5 h-5 text-purple-400" />
              <span>۵. لحن گویش و محتوایی</span>
            </label>
            <select
              value={formData.toneOfVoice}
              onChange={(e) => setFormData({ ...formData, toneOfVoice: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-purple-500 transition-colors"
            >
              {TONE_OPTIONS.map((tone) => (
                <option key={tone} value={tone}>
                  {tone}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* 5. Time commitment & Monetization Model */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-right">
            <label className="flex items-center gap-2 text-base font-bold text-slate-100">
              <Clock className="w-5 h-5 text-amber-400" />
              <span>۶. چند ساعت در هفته فرصت تولید محتوا داری؟</span>
            </label>
            <div className="flex items-center gap-4 pt-2">
              <input
                type="range"
                min={2}
                max={30}
                value={formData.weeklyHours}
                onChange={(e) => setFormData({ ...formData, weeklyHours: parseInt(e.target.value) })}
                className="w-full accent-sky-500"
              />
              <span className="font-mono font-bold text-sky-400 text-lg whitespace-nowrap">
                {formData.weeklyHours} ساعت
              </span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 text-right">
            <label className="flex items-center gap-2 text-base font-bold text-slate-100">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <span>۷. مدل نهایی درآمدزایی</span>
            </label>
            <input
              type="text"
              value={formData.monetizationModel}
              onChange={(e) => setFormData({ ...formData, monetizationModel: e.target.value })}
              placeholder="مثال: فروش دوره آنلاین، مشاوره، افیلیت مارکتینگ..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

        </div>

        {/* Submit Button */}
        <div className="pt-4 text-center">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto min-w-[280px] px-8 py-4 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:to-purple-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>در حال تحلیل هوشمند نیچ و برند شما...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                <span>تحلیل هوشمند و ساخت شناسنامه نیچ</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
