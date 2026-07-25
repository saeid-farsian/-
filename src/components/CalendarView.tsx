import React, { useState } from 'react';
import { 
  Plus, 
  Filter, 
  Grid, 
  Table, 
  Columns, 
  FileSpreadsheet, 
  FileText, 
  Sparkles, 
  Calendar as CalendarIcon,
  Search,
  CheckCircle2,
  Clock,
  Share2,
  Flame,
  Layers,
  Wand2
} from 'lucide-react';
import { ContentPost, SocialPlatform, PostStatus, ProjectProfile } from '../types';
import { PostDetailModal } from './PostDetailModal';
import { exportCalendarToExcel, printPDFReport } from '../utils/exportUtils';

interface CalendarViewProps {
  currentProfile: ProjectProfile;
  onUpdateCalendar: (posts: ContentPost[]) => void;
  onAddAiPost: (topic: string, platform: SocialPlatform) => Promise<void>;
  isAddingAiPost: boolean;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  currentProfile,
  onUpdateCalendar,
  onAddAiPost,
  isAddingAiPost
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'table' | 'kanban'>('grid');
  
  const [selectedPost, setSelectedPost] = useState<ContentPost | null>(null);
  const [showAddAiModal, setShowAddAiModal] = useState<boolean>(false);
  const [newTopic, setNewTopic] = useState<string>('');
  const [newPlatform, setNewPlatform] = useState<SocialPlatform>('Instagram');

  const posts = currentProfile.calendar || [];

  // Filtering
  const filteredPosts = posts.filter((p) => {
    const matchesPlatform = selectedPlatform === 'ALL' || p.platform === selectedPlatform;
    const matchesStatus = selectedStatus === 'ALL' || p.status === selectedStatus;
    const matchesQuery = !searchQuery.trim() || 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.hook.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.caption.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlatform && matchesStatus && matchesQuery;
  });

  const handleUpdateSinglePost = (updated: ContentPost) => {
    const newCalendar = posts.map((p) => (p.id === updated.id ? updated : p));
    onUpdateCalendar(newCalendar);
    setSelectedPost(updated);
  };

  const handleDeletePost = (id: string) => {
    const newCalendar = posts.filter((p) => p.id !== id);
    onUpdateCalendar(newCalendar);
    if (selectedPost?.id === id) setSelectedPost(null);
  };

  const handleCreateAiPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    await onAddAiPost(newTopic, newPlatform);
    setNewTopic('');
    setShowAddAiModal(false);
  };

  const getStatusBadge = (status: PostStatus) => {
    switch (status) {
      case 'Published':
        return <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[11px] font-semibold">منتشرشده</span>;
      case 'Ready':
        return <span className="px-2.5 py-0.5 rounded-md bg-sky-500/20 text-sky-400 text-[11px] font-semibold">آماده انتشار</span>;
      case 'Draft':
        return <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[11px] font-semibold">پیش‌نویس</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-400 text-[11px] font-semibold">برنامه‌ریزی‌شد</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 py-6 px-4 text-right">
      
      {/* Top Action Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-3xl border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-sky-400" />
            <h1 className="text-xl font-extrabold text-white">تقویم محتوایی کارآمد</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-400 font-mono text-xs font-bold">
              {filteredPosts.length} از {posts.length} پست
            </span>
          </div>
          <p className="text-xs text-slate-400">
            مدیریت کامل سناریوها، کاپشن‌ها، هشتگ‌ها و انتشار در شبکه‌های اجتماعی
          </p>
        </div>

        {/* View Mode & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Export Quick Buttons */}
          <button
            onClick={() => exportCalendarToExcel(posts, currentProfile.title)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold border border-slate-700 transition-colors"
            title="خروجی اکسل"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">دانلود اکسل</span>
          </button>

          <button
            onClick={() => printPDFReport(currentProfile)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 text-xs font-semibold border border-slate-700 transition-colors"
            title="خروجی PDF"
          >
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">گزارش PDF</span>
          </button>

          {/* View Toggles */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'grid' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="نمای شبکه‌ای"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'table' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="نمای جدولی"
            >
              <Table className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'kanban' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="نمای کانبان"
            >
              <Columns className="w-4 h-4" />
            </button>
          </div>

          {/* Add Post Button */}
          <button
            onClick={() => setShowAddAiModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-sky-500/20 transition-all"
          >
            <Wand2 className="w-4 h-4" />
            <span>تولید پست جدید با AI</span>
          </button>

        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        
        {/* Platform Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {['ALL', 'Instagram', 'LinkedIn', 'Telegram', 'YouTube', 'Twitter', 'TikTok'].map((plat) => {
            const active = selectedPlatform === plat;
            const labelMap: Record<string, string> = {
              ALL: 'همه پلتفرم‌ها',
              Instagram: 'اینستاگرام',
              LinkedIn: 'لینکدین',
              Telegram: 'تلگرام',
              YouTube: 'یوتیوب',
              Twitter: 'توییتر / ایکس',
              TikTok: 'تیک‌تاک'
            };
            return (
              <button
                key={plat}
                onClick={() => setSelectedPlatform(plat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-sky-500 text-white shadow-md'
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {labelMap[plat]}
              </button>
            );
          })}
        </div>

        {/* Search & Status Filter */}
        <div className="flex items-center gap-3">
          
          <div className="relative flex-1 md:w-56">
            <Search className="w-4 h-4 text-slate-500 absolute top-2.5 right-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در محتوا..."
              className="w-full pr-9 pl-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-sky-500"
          >
            <option value="ALL">همه وضعیت‌ها</option>
            <option value="Planned">برنامه‌ریزی‌شده</option>
            <option value="Draft">پیش‌نویس</option>
            <option value="Ready">آماده انتشار</option>
            <option value="Published">منتشرشده</option>
          </select>

        </div>

      </div>

      {/* Main Content Render */}
      {filteredPosts.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-dashed border-slate-800 space-y-3">
          <CalendarIcon className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">هیچ پستی یافت نشد</h3>
          <p className="text-xs text-slate-500">
            فیلترها را تغییر دهید یا دکمه «تولید پست جدید با AI» را بزنید.
          </p>
        </div>
      ) : viewMode === 'grid' ? (

        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              onClick={() => setSelectedPost(post)}
              className="group cursor-pointer p-5 rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-sky-500/50 shadow-lg hover:shadow-sky-500/10 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                
                {/* Card Meta Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-950 text-sky-400 font-mono text-xs font-bold border border-slate-800">
                      روز {post.dayNumber}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {post.platform} • {post.format}
                    </span>
                  </div>
                  {getStatusBadge(post.status)}
                </div>

                {/* Title */}
                <h3 className="text-sm font-bold text-slate-100 group-hover:text-sky-300 transition-colors line-clamp-2 leading-relaxed">
                  {post.title}
                </h3>

                {/* Hook Box */}
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-300 space-y-1">
                  <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    <span>قلاب (Hook):</span>
                  </span>
                  <p className="line-clamp-2 italic text-slate-200">{post.hook}</p>
                </div>

                {/* Lead Magnet */}
                {post.leadHook && (
                  <div className="text-[11px] text-emerald-400 font-medium truncate">
                    🧲 لید: {post.leadHook}
                  </div>
                )}

              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                <span className="truncate max-w-[140px] text-slate-400">{post.pillarName}</span>
                <span className="text-sky-400 group-hover:translate-x-[-2px] transition-transform font-medium">
                  مشاهده سناریو و کاپشن ←
                </span>
              </div>
            </div>
          ))}
        </div>

      ) : viewMode === 'table' ? (

        /* Table View */
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl">
          <table className="w-full text-right text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="p-3.5">روز</th>
                <th className="p-3.5">عنوان محتوا</th>
                <th className="p-3.5">پلتفرم / فرمت</th>
                <th className="p-3.5">قلاب (Hook)</th>
                <th className="p-3.5">پیشنهاد لید (Lead Hook)</th>
                <th className="p-3.5">زمان انتشار</th>
                <th className="p-3.5">وضعیت</th>
                <th className="p-3.5 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredPosts.map((post) => (
                <tr
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <td className="p-3.5 font-mono font-bold text-sky-400 whitespace-nowrap">
                    روز {post.dayNumber}
                  </td>
                  <td className="p-3.5 font-semibold text-slate-100 max-w-xs truncate">
                    {post.title}
                  </td>
                  <td className="p-3.5 whitespace-nowrap text-slate-400">
                    {post.platform} • {post.format}
                  </td>
                  <td className="p-3.5 text-slate-300 max-w-xs truncate italic">
                    {post.hook}
                  </td>
                  <td className="p-3.5 text-emerald-400 max-w-xs truncate">
                    {post.leadHook || '-'}
                  </td>
                  <td className="p-3.5 text-slate-400 whitespace-nowrap">
                    {post.bestPostingTime}
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    {getStatusBadge(post.status)}
                  </td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <button className="px-3 py-1 rounded-lg bg-sky-500/10 text-sky-400 font-bold hover:bg-sky-500/20">
                      مشاهده جزئیات
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      ) : (

        /* Kanban Board View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(['Planned', 'Draft', 'Ready', 'Published'] as PostStatus[]).map((st) => {
            const statusLabelMap: Record<PostStatus, string> = {
              Planned: 'برنامه‌ریزی‌شده',
              Draft: 'پیش‌نویس',
              Ready: 'آماده انتشار',
              Published: 'منتشرشده'
            };
            const colPosts = filteredPosts.filter((p) => p.status === st);

            return (
              <div key={st} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-xs text-slate-200">{statusLabelMap[st]}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono text-[11px]">
                    {colPosts.length}
                  </span>
                </div>

                <div className="space-y-3 min-h-[300px]">
                  {colPosts.map((post) => (
                    <div
                      key={post.id}
                      onClick={() => setSelectedPost(post)}
                      className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-500 cursor-pointer space-y-2 transition-all"
                    >
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <span className="font-mono text-sky-400 font-bold">روز {post.dayNumber}</span>
                        <span>{post.platform}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-100 line-clamp-2 leading-relaxed">
                        {post.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 line-clamp-1 italic">
                        {post.hook}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      )}

      {/* Detail Modal */}
      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          isOpen={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          onUpdatePost={handleUpdateSinglePost}
          onDeletePost={handleDeletePost}
        />
      )}

      {/* Add AI Post Dialog */}
      {showAddAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 text-right shadow-2xl">
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <span>تولید هوشمند یک پست جدید</span>
            </h3>

            <form onSubmit={handleCreateAiPost} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">موضوع یا عنوان کانسپت پست:</label>
                <input
                  type="text"
                  required
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="مثال: ۵ اشتباه مهلک در استارتاپ‌ها..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">پلتفرم هدف:</label>
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as SocialPlatform)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                >
                  <option value="Instagram">اینستاگرام</option>
                  <option value="LinkedIn">لینکدین</option>
                  <option value="Telegram">تلگرام</option>
                  <option value="YouTube">یوتیوب</option>
                  <option value="Twitter">توییتر / ایکس</option>
                  <option value="TikTok">تیک‌تاک</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAiModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={isAddingAiPost}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
                >
                  {isAddingAiPost ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>در حال تولید...</span>
                    </>
                  ) : (
                    <span>تولید و افزودن به تقویم</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
