import React, { useState } from 'react';
import { 
  Sparkles, 
  Calendar as CalendarIcon, 
  Lightbulb, 
  MessageSquareText, 
  FolderPlus, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  ChevronDown,
  Compass,
  Layers
} from 'lucide-react';
import { ProjectProfile } from '../types';
import { exportCalendarToExcel, exportToMarkdown, exportProfileJSON, printPDFReport } from '../utils/exportUtils';

interface HeaderProps {
  activeTab: 'questionnaire' | 'blueprint' | 'calendar' | 'ideas' | 'chat';
  setActiveTab: (tab: 'questionnaire' | 'blueprint' | 'calendar' | 'ideas' | 'chat') => void;
  currentProfile: ProjectProfile;
  allProfiles: ProjectProfile[];
  onSelectProfile: (id: string) => void;
  onNewProject: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentProfile,
  allProfiles,
  onSelectProfile,
  onNewProject
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 text-slate-100 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo & Project Switcher */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>

            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-right transition-colors"
                title="تغییر پروژه"
              >
                <div>
                  <div className="text-xs text-sky-400 font-medium">دستیار هوشمند محتوا</div>
                  <div className="text-sm font-bold text-slate-100 truncate max-w-[160px] sm:max-w-[220px]">
                    {currentProfile.title}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 text-right animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 border-b border-slate-800 flex justify-between items-center">
                    <span>پروژه‌های ذخیره‌شده</span>
                    <span className="text-sky-400 font-mono">{allProfiles.length}</span>
                  </div>

                  <div className="max-h-60 overflow-y-auto py-1">
                    {allProfiles.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProfile(p.id);
                          setShowProfileMenu(false);
                        }}
                        className={`w-full text-right px-4 py-2.5 text-sm flex items-center justify-between transition-colors ${
                          p.id === currentProfile.id
                            ? 'bg-sky-500/10 text-sky-400 font-semibold border-r-2 border-sky-500'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="truncate">{p.title}</span>
                        {p.id === currentProfile.id && <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />}
                      </button>
                    ))}
                  </div>

                  <div className="p-2 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        onNewProject();
                      }}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium transition-colors"
                    >
                      <FolderPlus className="w-4 h-4" />
                      <span>ایجاد پروژه جدید</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('questionnaire')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'questionnaire' || activeTab === 'blueprint'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>کشف نیچ و استراتژی</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'calendar'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>تقویم محتوایی ({currentProfile.calendar.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('ideas')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'ideas'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>ایده‌پرداز</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'chat'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <MessageSquareText className="w-4 h-4" />
              <span>دستیار هوشمند چت</span>
            </button>
          </nav>

          {/* Export Menu */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-sky-600/20 transition-all"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">دانلود / خروجی گرفتن</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {showExportMenu && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 text-right animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 border-b border-slate-800">
                  گزینه‌های خروجی تقویم و استراتژی
                </div>

                <button
                  onClick={() => {
                    exportCalendarToExcel(currentProfile.calendar, currentProfile.title);
                    setShowExportMenu(false);
                  }}
                  className="w-full text-right px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="font-semibold text-emerald-400">دانلود فایل اکسل (.xlsx)</div>
                    <div className="text-[10px] text-slate-400">مناسب تقویم محتوایی با ساختار راست‌چین</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    printPDFReport(currentProfile);
                    setShowExportMenu(false);
                  }}
                  className="w-full text-right px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                >
                  <FileText className="w-4 h-4 text-rose-400" />
                  <div>
                    <div className="font-semibold text-rose-400">خروجی PDF / پرینت گزارش</div>
                    <div className="text-[10px] text-slate-400">گزارش کامل پروپوزال و تقویم آماده چاپ</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    exportToMarkdown(currentProfile);
                    setShowExportMenu(false);
                  }}
                  className="w-full text-right px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
                >
                  <Layers className="w-4 h-4 text-sky-400" />
                  <div>
                    <div className="font-semibold text-sky-400">دانلود فایل متنی (.md)</div>
                    <div className="text-[10px] text-slate-400">فرمت مارک‌داون قابل ویرایش</div>
                  </div>
                </button>

                <div className="border-t border-slate-800 mt-1 pt-1">
                  <button
                    onClick={() => {
                      exportProfileJSON(currentProfile);
                      setShowExportMenu(false);
                    }}
                    className="w-full text-right px-4 py-2 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200 flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>دانلود پشتیبان کامل (JSON)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('questionnaire')}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg ${
              activeTab === 'questionnaire' || activeTab === 'blueprint' ? 'text-sky-400 font-bold' : 'text-slate-400'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>نیچ</span>
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg ${
              activeTab === 'calendar' ? 'text-sky-400 font-bold' : 'text-slate-400'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>تقویم</span>
          </button>
          <button
            onClick={() => setActiveTab('ideas')}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg ${
              activeTab === 'ideas' ? 'text-sky-400 font-bold' : 'text-slate-400'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>ایده‌ها</span>
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex flex-col items-center gap-1 p-1.5 rounded-lg ${
              activeTab === 'chat' ? 'text-sky-400 font-bold' : 'text-slate-400'
            }`}
          >
            <MessageSquareText className="w-4 h-4" />
            <span>چت</span>
          </button>
        </div>

      </div>
    </header>
  );
};
