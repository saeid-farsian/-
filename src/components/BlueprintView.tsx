import React, { useState } from 'react';
import { 
  Sparkles, 
  Target, 
  Layers, 
  Magnet, 
  DollarSign, 
  Share2, 
  Calendar as CalendarIcon, 
  Edit3, 
  Check, 
  Copy,
  ArrowLeft,
  Wand2
} from 'lucide-react';
import { NicheBlueprint, QuestionnaireState } from '../types';

interface BlueprintViewProps {
  blueprint: NicheBlueprint;
  questionnaire: QuestionnaireState;
  onGenerateCalendar: (days: number) => void;
  onEditQuestionnaire: () => void;
  isGeneratingCalendar: boolean;
}

export const BlueprintView: React.FC<BlueprintViewProps> = ({
  blueprint,
  questionnaire,
  onGenerateCalendar,
  onEditQuestionnaire,
  isGeneratingCalendar
}) => {
  const [selectedDays, setSelectedDays] = useState<number>(7);
  const [copiedBio, setCopiedBio] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBio(key);
    setTimeout(() => setCopiedBio(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6 px-4 text-right">
      
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 border border-sky-800/50 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold">
              شناسنامه اختصاصی نیچ و استراتژی
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              {blueprint.nicheName}
            </h1>
            <p className="text-slate-400 text-sm">
              زیرنیچ تخصصی: <span className="text-sky-300 font-medium">{blueprint.subNiche}</span>
            </p>
          </div>

          <button
            onClick={onEditQuestionnaire}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>ویرایش اطلاعات ورودی</span>
          </button>
        </div>

        {/* UVP Callout */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-sky-500/30 text-sky-200 text-sm leading-relaxed">
          <span className="font-bold text-sky-400 block mb-1">💡 ارزش پیشنهادی منحصربه‌فرد (UVP):</span>
          {blueprint.valueProposition}
        </div>
      </div>

      {/* Target Audience Avatar */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-100">
          <Target className="w-5 h-5 text-indigo-400" />
          <span>پرپوزال مخاطب هدف (Target Audience Avatar)</span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          {blueprint.audienceAvatar}
        </p>
      </div>

      {/* Content Pillars */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-100">
          <Layers className="w-5 h-5 text-purple-400" />
          <span>۴ ستون اصلی تولید محتوا (Content Pillars)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {blueprint.contentPillars.map((pillar, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100 text-base">{pillar.name}</span>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-mono text-xs font-bold">
                  {pillar.percentage}%
                </span>
              </div>

              {/* Meter */}
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full"
                  style={{ width: `${pillar.percentage}%` }}
                ></div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{pillar.description}</p>

              {pillar.exampleTopics && pillar.exampleTopics.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500">مثال موضوعات:</span>
                  <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                    {pillar.exampleTopics.map((topic, tidx) => (
                      <li key={tidx} className="truncate">{topic}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Suggested Social Bios */}
      {blueprint.suggestedBio && (
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-100">
            <Share2 className="w-5 h-5 text-pink-400" />
            <span>متن بیو پیشنهادی پروفایل‌ها</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {blueprint.suggestedBio.instagram && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-pink-400">بیو اینستاگرام</span>
                  <button
                    onClick={() => copyToClipboard(blueprint.suggestedBio.instagram!, 'insta')}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedBio === 'insta' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>کپی</span>
                  </button>
                </div>
                <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-mono bg-slate-900/50 p-2.5 rounded-lg">
                  {blueprint.suggestedBio.instagram}
                </p>
              </div>
            )}

            {blueprint.suggestedBio.linkedin && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-sky-400">بیو / Headline لینکدین</span>
                  <button
                    onClick={() => copyToClipboard(blueprint.suggestedBio.linkedin!, 'linkedin')}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedBio === 'linkedin' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>کپی</span>
                  </button>
                </div>
                <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed font-mono bg-slate-900/50 p-2.5 rounded-lg">
                  {blueprint.suggestedBio.linkedin}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lead Magnet & Monetization */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Lead Magnet */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-100">
            <Magnet className="w-5 h-5 text-amber-400" />
            <span>ایده‌های لید مگنت (جذب فالوور راغب)</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {blueprint.leadMagnetIdeas.map((idea, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-amber-400 font-bold">•</span>
                <span>{idea}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Monetization Tips */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-100">
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <span>استراتژی درآمدزایی مستقیم</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300">
            {blueprint.monetizationTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Generate Calendar CTA Card */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 text-white text-center space-y-5 shadow-2xl">
        <div className="max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-4 h-4" />
            <span>مرحله بعدی: ساخت تقویم محتوایی</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            تقویم محتوایی اختصاصی خود را تولید کنید
          </h2>
          <p className="text-sky-100 text-xs sm:text-sm">
            ایجنت هوش مصنوعی بر اساس این نیچ، تمام سناریوها، قلاب‌ها، کاپشن‌ها، هشتگ‌ها و زمان‌های انتشار را آماده می‌کند.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-medium text-sky-100">تعداد روزهای برنامه‌ریزی:</span>
          {[7, 14, 30].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setSelectedDays(days)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedDays === days
                  ? 'bg-white text-indigo-600 shadow-lg'
                  : 'bg-black/20 text-white hover:bg-black/40'
              }`}
            >
              {days} روزه
            </button>
          ))}
        </div>

        <div className="pt-2">
          <button
            onClick={() => onGenerateCalendar(selectedDays)}
            disabled={isGeneratingCalendar}
            className="w-full sm:w-auto min-w-[280px] px-8 py-4 rounded-2xl bg-white text-indigo-600 hover:bg-sky-50 font-black text-base shadow-xl flex items-center justify-center gap-3 transition-all transform hover:scale-105 disabled:opacity-60"
          >
            {isGeneratingCalendar ? (
              <>
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <span>در حال تولید تقویم محتوایی {selectedDays} روزه...</span>
              </>
            ) : (
              <>
                <CalendarIcon className="w-5 h-5" />
                <span>تولید تقویم محتوایی {selectedDays} روزه با AI</span>
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
