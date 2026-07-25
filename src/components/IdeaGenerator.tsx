import React, { useState } from 'react';
import { 
  Lightbulb, 
  Sparkles, 
  Plus, 
  Flame, 
  Share2, 
  Check, 
  Trash2, 
  Calendar as CalendarIcon,
  Wand2
} from 'lucide-react';
import { ContentIdea, SocialPlatform, ProjectProfile } from '../types';

interface IdeaGeneratorProps {
  currentProfile: ProjectProfile;
  onSaveIdea: (idea: ContentIdea) => void;
  onRemoveIdea: (id: string) => void;
  onAddIdeaToCalendar: (idea: ContentIdea) => void;
}

export const IdeaGenerator: React.FC<IdeaGeneratorProps> = ({
  currentProfile,
  onSaveIdea,
  onRemoveIdea,
  onAddIdeaToCalendar
}) => {
  const [targetPlatform, setTargetPlatform] = useState<SocialPlatform>('Instagram');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [generatedIdeas, setGeneratedIdeas] = useState<ContentIdea[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const nicheName = currentProfile.blueprint?.nicheName || currentProfile.questionnaire.skills || 'تولید محتوا';

  const handleGenerateIdeas = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nicheName: customTopic.trim() ? `${nicheName} - ${customTopic}` : nicheName,
          platform: targetPlatform,
          count: 6
        })
      });

      const data = await res.json();
      if (data.success && data.ideas) {
        const formatted: ContentIdea[] = data.ideas.map((item: any, idx: number) => ({
          id: `ai-idea-${Date.now()}-${idx}`,
          title: item.title,
          category: item.category || 'ایده جدید',
          description: item.description,
          hook: item.hook,
          targetPlatform: targetPlatform
        }));
        setGeneratedIdeas(formatted);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCalendar = (idea: ContentIdea) => {
    onAddIdeaToCalendar(idea);
    setAddedIds((prev) => new Set(prev).add(idea.id));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6 px-4 text-right">
      
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-amber-950 via-slate-900 to-indigo-950 border border-amber-800/40 shadow-2xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
          <Lightbulb className="w-3.5 h-3.5" />
          <span>موتور هوشمند ایده‌پردازی و سوژه‌یابی ویروسی</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          ایده‌های ترند و ایده‌پردازی برای نیچ «{nicheName}»
        </h1>
        <p className="text-slate-300 text-sm leading-relaxed">
          اگر دچار کمبود سوژه شده‌اید، پلتفرم هدف را انتخاب کنید تا هوش مصنوعی ایده‌های جذاب با قلاب‌های ۳ ثانیه‌ای آماده کند.
        </p>
      </div>

      {/* Generation Form */}
      <form onSubmit={handleGenerateIdeas} className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">انتخاب شبکه اجتماعی:</label>
            <select
              value={targetPlatform}
              onChange={(e) => setTargetPlatform(e.target.value as SocialPlatform)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            >
              <option value="Instagram">اینستاگرام (ریلز / کاروسل)</option>
              <option value="LinkedIn">لینکدین (پست تخصصی / مقاله)</option>
              <option value="Telegram">تلگرام (کانال متنی / ویس‌چت)</option>
              <option value="YouTube">یوتیوب (ویدیو طولانی / شورتس)</option>
              <option value="Twitter">توییتر / ایکس (ثردهای جذاب)</option>
              <option value="TikTok">تیک‌تاک (ویدیوهای ویروسی کوتاه)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300">موضوع خاص (اختیاری):</label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="مثلاً: تکنیک‌های فروش، ابزارهای کاربردی، تجربه شکست..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

        </div>

        <div className="pt-2 text-left">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                <span>در حال ایده‌پردازی توسط AI...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>تولید ۶ ایده جدید ویروسی</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Generated Ideas Grid */}
      {generatedIdeas.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>ایده‌های تولیدشده جدید:</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generatedIdeas.map((idea) => {
              const isAdded = addedIds.has(idea.id);
              return (
                <div
                  key={idea.id}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 space-y-3 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 text-[11px] font-semibold">
                        {idea.category}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {idea.targetPlatform}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-100">{idea.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{idea.description}</p>

                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        <span>قلاب پیشنهادی:</span>
                      </span>
                      <p className="italic text-slate-200">{idea.hook}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onSaveIdea(idea)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                    >
                      ذخیره در بانک ایده
                    </button>

                    <button
                      onClick={() => handleAddToCalendar(idea)}
                      disabled={isAdded}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        isAdded
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>افزوده شد به تقویم</span>
                        </>
                      ) : (
                        <>
                          <CalendarIcon className="w-3.5 h-3.5" />
                          <span>افزودن به تقویم محتوایی</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Saved Ideas Bank */}
      {currentProfile.savedIdeas && currentProfile.savedIdeas.length > 0 && (
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-sky-400" />
              <span>بانک ایده‌های ذخیره‌شده شما ({currentProfile.savedIdeas.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentProfile.savedIdeas.map((saved) => (
              <div
                key={saved.id}
                className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 relative group"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-sky-400">{saved.category}</span>
                  <button
                    onClick={() => onRemoveIdea(saved.id)}
                    className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                    title="حذف ایده"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="text-xs font-bold text-slate-200">{saved.title}</h4>
                <p className="text-[11px] text-slate-400">{saved.description}</p>
                <div className="pt-2 text-left">
                  <button
                    onClick={() => onAddIdeaToCalendar(saved)}
                    className="px-3 py-1 rounded-lg bg-sky-600/20 text-sky-300 text-[11px] font-semibold hover:bg-sky-600 hover:text-white transition-colors"
                  >
                    + انتقال به تقویم
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
