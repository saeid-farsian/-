import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Calendar as CalendarIcon, 
  Sparkles, 
  Tag, 
  Clock, 
  Share2, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Trash2, 
  CheckCircle2, 
  Flame,
  HelpCircle
} from 'lucide-react';
import { ContentPost, PostStatus } from '../types';

interface PostDetailModalProps {
  post: ContentPost;
  isOpen: boolean;
  onClose: () => void;
  onUpdatePost: (updated: ContentPost) => void;
  onDeletePost: (id: string) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  isOpen,
  onClose,
  onUpdatePost,
  onDeletePost
}) => {
  if (!isOpen) return null;

  const [editedPost, setEditedPost] = useState<ContentPost>({ ...post });
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isEditingCaption, setIsEditingCaption] = useState(false);

  const copyText = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleStatusChange = (status: PostStatus) => {
    const updated = { ...editedPost, status };
    setEditedPost(updated);
    onUpdatePost(updated);
  };

  const handleSaveTextEdits = () => {
    onUpdatePost(editedPost);
    setIsEditingCaption(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 text-right max-h-[90vh] overflow-y-auto my-auto">
        
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-400 text-xs font-bold font-mono">
                روز {editedPost.dayNumber}
              </span>
              <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
                {editedPost.platform}
              </span>
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold">
                {editedPost.format}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white pt-1">
              {editedPost.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status bar selector */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800">
          <span className="text-xs font-medium text-slate-400">وضعیت این پست:</span>
          <div className="flex items-center gap-2">
            {(['Planned', 'Draft', 'Ready', 'Published'] as PostStatus[]).map((st) => {
              const labelMap: Record<PostStatus, string> = {
                Planned: 'برنامه‌ریزی‌شده',
                Draft: 'پیش‌نویس',
                Ready: 'آماده انتشار',
                Published: 'منتشرشده'
              };
              const active = editedPost.status === st;
              return (
                <button
                  key={st}
                  onClick={() => handleStatusChange(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? st === 'Published'
                        ? 'bg-emerald-500 text-white'
                        : st === 'Ready'
                        ? 'bg-sky-500 text-white'
                        : st === 'Draft'
                        ? 'bg-amber-500 text-white'
                        : 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {labelMap[st]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. Hook */}
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              <span>قلاب ۳ ثانیه‌ای (Hook):</span>
            </span>
            <button
              onClick={() => copyText(editedPost.hook, 'hook')}
              className="text-xs text-rose-300 hover:text-white flex items-center gap-1"
            >
              {copiedField === 'hook' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>کپی</span>
            </button>
          </div>
          <p className="text-sm font-semibold text-slate-100 leading-relaxed">
            {editedPost.hook}
          </p>
        </div>

        {/* 2. Lead Magnet Hook & CTA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
            <span className="text-xs font-bold text-emerald-400 block">🧲 پیشنهاد جذب لید (Lead Hook):</span>
            <p className="text-xs text-slate-200 leading-relaxed">{editedPost.leadHook}</p>
          </div>
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 space-y-1">
            <span className="text-xs font-bold text-sky-400 block">📣 دعوت به عمل (CTA):</span>
            <p className="text-xs text-slate-200 leading-relaxed">{editedPost.callToAction}</p>
          </div>
        </div>

        {/* 3. Main Script or Slide-by-slide */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>سناریو کامل / اسلایدها:</span>
            </span>
            <button
              onClick={() => {
                const fullScript = Array.isArray(editedPost.mainScriptOrSlides)
                  ? editedPost.mainScriptOrSlides.join('\n')
                  : editedPost.mainScriptOrSlides;
                copyText(fullScript, 'script');
              }}
              className="text-xs text-indigo-300 hover:text-white flex items-center gap-1"
            >
              {copiedField === 'script' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>کپی سناریو</span>
            </button>
          </div>

          <div className="text-xs text-slate-300 leading-relaxed space-y-2">
            {Array.isArray(editedPost.mainScriptOrSlides) ? (
              <ol className="space-y-2 list-decimal list-inside">
                {editedPost.mainScriptOrSlides.map((slide, sidx) => (
                  <li key={sidx} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="font-semibold">{slide}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="whitespace-pre-line bg-slate-900 p-3 rounded-lg border border-slate-800">
                {editedPost.mainScriptOrSlides}
              </p>
            )}
          </div>
        </div>

        {/* 4. Full Caption */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>کاپشن اصلی:</span>
            </span>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsEditingCaption(!isEditingCaption)}
                className="text-xs text-slate-400 hover:text-white"
              >
                {isEditingCaption ? 'انصراف' : 'ویرایش متن'}
              </button>
              <button
                onClick={() => copyText(editedPost.caption + '\n\n' + (editedPost.hashtags || []).join(' '), 'caption')}
                className="text-xs text-sky-400 hover:text-white flex items-center gap-1 font-bold"
              >
                {copiedField === 'caption' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>کپی کاپشن کامل</span>
              </button>
            </div>
          </div>

          {isEditingCaption ? (
            <div className="space-y-2">
              <textarea
                rows={6}
                value={editedPost.caption}
                onChange={(e) => setEditedPost({ ...editedPost, caption: e.target.value })}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 font-mono leading-relaxed"
              />
              <button
                onClick={handleSaveTextEdits}
                className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-500"
              >
                ذخیره ویرایش
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans bg-slate-900 p-3 rounded-xl border border-slate-800">
              {editedPost.caption}
            </p>
          )}

          {/* Hashtags */}
          {editedPost.hashtags && editedPost.hashtags.length > 0 && (
            <div className="pt-2">
              <span className="text-[11px] font-bold text-slate-400 block mb-1">هشتگ‌ها:</span>
              <div className="flex flex-wrap gap-1.5 dir-rtl">
                {editedPost.hashtags.map((tag, tidx) => (
                  <span key={tidx} className="px-2 py-0.5 rounded-md bg-slate-800 text-sky-300 text-[11px] font-mono">
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Visual & Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-amber-400 block">🖼️ راهنمای ساخت تصویر / کاور:</span>
            <p className="text-xs text-slate-300">{editedPost.visualPrompt}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-purple-400 block">⏰ بهترین زمان انتشار:</span>
            <p className="text-xs text-slate-300">{editedPost.bestPostingTime}</p>
            {editedPost.engagementTips && (
              <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                💡 {editedPost.engagementTips}
              </p>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            onClick={() => {
              if (confirm('آیا از حذف این پست از تقویم مطمئن هستید؟')) {
                onDeletePost(post.id);
                onClose();
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>حذف این پست</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
          >
            بستن
          </button>
        </div>

      </div>
    </div>
  );
};
