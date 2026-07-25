import React, { useState } from 'react';
import { X, FolderPlus, Sparkles, Check } from 'lucide-react';
import { ProjectProfile } from '../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (title: string, presetSkills?: string) => void;
}

const PRESETS = [
  {
    title: 'برند شخصی آموزش هوش مصنوعی و برنامه‌نویسی',
    skills: 'هوش مصنوعی، کدنویسی، پایتون، ابزارهای AI، پرامپت‌نویسی',
    icon: '🤖'
  },
  {
    title: 'پیج املاک و سرمایه‌گذاری ملکی',
    skills: 'مشاوره خرید و فروش ملک، سرمایه‌گذاری، بررسی مناطق، نکات حقوقی معامله',
    icon: '🏢'
  },
  {
    title: 'کانال و پیج آموزش زبان انگلیسی',
    skills: 'لغات کاربردی، اصطلاحات خیابانی انگلیسی، اپلای، مکالمه روزمره',
    icon: '🇬🇧'
  },
  {
    title: 'برند شخصی سلامتی، تغذیه و فیتنس',
    skills: 'برنامه ورزشی، رژیم غذایی سالم، مکمل‌ها، کاهش وزن تخصصی',
    icon: '🏋️‍♂️'
  }
];

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<typeof PRESETS[0] | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || selectedPreset?.title || 'پروژه جدید تولید محتوا';
    onCreateProject(finalTitle, selectedPreset?.skills);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 text-right my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-extrabold text-white">ایجاد پروژه جدید تولید محتوا</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">عنوان پروژه یا نام پیج/برند:</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: پیج آموزش طراحی سایت، کانال املاک شمال..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Presets */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">یا از قالب‌های آماده انتخاب کنید:</label>
            <div className="grid grid-cols-1 gap-2">
              {PRESETS.map((preset, idx) => {
                const isSelected = selectedPreset?.title === preset.title;
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setTitle(preset.title);
                    }}
                    className={`p-3 rounded-xl border text-right text-xs flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-500/10 text-sky-300 font-bold'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{preset.icon}</span>
                      <div className="space-y-0.5">
                        <div>{preset.title}</div>
                        <div className="text-[10px] text-slate-500">{preset.skills}</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-sky-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-lg shadow-sky-600/20"
            >
              ایجاد و شروع پروپوزال
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
