import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  HelpCircle, 
  Trash2,
  RefreshCw,
  Zap,
  MessageSquareText
} from 'lucide-react';
import { ChatMessage, ProjectProfile } from '../types';

interface AiChatAgentProps {
  currentProfile: ProjectProfile;
}

const QUICK_PROMPTS = [
  'چطور بازدید ریلزهای پیجم رو در هفته اول دو برابر کنم؟',
  'برام یک قلاب (Hook) هیجان‌انگیز برای پست جدیدم پیشنهاد بده',
  'چطور یک فایل لید مگنت رایگان برای دریافت دایرکت بسازم؟',
  'چطور در لینکدین به عنوان متخصص شناخته بشم و پروژه‌های گران‌تر بگیرم؟',
  'بهترین ساختار برای یک ویدیوی آموزشی ۳۰ ثانیه‌ای چیه؟'
];

export const AiChatAgent: React.FC<AiChatAgentProps> = ({ currentProfile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'agent',
      text: `سلام! من مشاور و دستیار هوشمند تولید محتوای شما هستم. 👋\n\nمن تمام اطلاعات پروژه شما در نیچ «${currentProfile.blueprint?.nicheName || currentProfile.questionnaire.skills || 'تولید محتوا'}» رو می‌دونم. چطور می‌تونم کمکتون کنم تا محتواهای باکیفیت‌تر تولید کنید یا فروشتون رو افزایش بدید؟`,
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/chat-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          context: {
            niche: currentProfile.blueprint?.nicheName || currentProfile.questionnaire.skills,
            audience: currentProfile.blueprint?.audienceAvatar || currentProfile.questionnaire.targetAudience,
            goal: currentProfile.questionnaire.primaryGoal
          }
        })
      });

      const data = await res.json();
      if (data.success && data.text) {
        const agentMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'agent',
          text: data.text,
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, agentMsg]);
      } else {
        throw new Error(data.error || 'خطا در دریافت پاسخ');
      }
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'agent',
          text: 'متأسفانه مشکلی در پاسخ‌دهی رخ داد. لطفاً مجدداً تلاش کنید.',
          timestamp: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 px-4 text-right">
      
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-sky-950 border border-indigo-800/40 shadow-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
            <Bot className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white">دستیار ارشد استراتژی محتوا</h1>
            <p className="text-xs text-sky-300">
              مشاور اختصاصی شما در نیچ «{currentProfile.blueprint?.nicheName || 'شما'}»
            </p>
          </div>
        </div>

        <button
          onClick={() => setMessages([messages[0]])}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors text-xs flex items-center gap-1.5"
          title="پاک کردن گفتوگو"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">پاک‌سازی چت</span>
        </button>
      </div>

      {/* Quick Suggestions */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>پیشنهاد پرسش‌های سریع:</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 text-slate-300 text-xs text-right transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Window */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 min-h-[420px] max-h-[550px] overflow-y-auto space-y-4 shadow-2xl">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-md ${
                msg.sender === 'user' ? 'bg-sky-600' : 'bg-indigo-600'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[82%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                msg.sender === 'user'
                  ? 'bg-sky-600 text-white rounded-tr-none'
                  : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-tl-none shadow-inner'
              }`}
            >
              <div>{msg.text}</div>
              <div
                className={`text-[10px] mt-2 ${
                  msg.sender === 'user' ? 'text-sky-200 text-left' : 'text-slate-500 text-left'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
              <span>دستیار در حال تنظیم پاسخ استراتژیک...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Field */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="سوال یا درخواست خود را اینجا بنویسید (مثلاً: یک سناریوی ۳۰ ثانیه‌ای برای ریلز بگو)..."
          className="flex-1 px-5 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-lg"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isTyping}
          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 disabled:opacity-50 transition-all"
        >
          <Send className="w-4 h-4 rotate-180" />
          <span className="hidden sm:inline">ارسال</span>
        </button>
      </form>

    </div>
  );
};
