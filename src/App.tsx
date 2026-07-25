import React, { useState, useEffect } from 'react';
import { 
  ProjectProfile, 
  QuestionnaireState, 
  NicheBlueprint, 
  ContentPost, 
  ContentIdea, 
  SocialPlatform 
} from './types';
import { 
  loadAllProfiles, 
  saveAllProfiles, 
  getActiveProfileId, 
  setActiveProfileId, 
  DEFAULT_PROFILE 
} from './utils/storage';
import { Header } from './components/Header';
import { QuestionnaireForm } from './components/QuestionnaireForm';
import { BlueprintView } from './components/BlueprintView';
import { CalendarView } from './components/CalendarView';
import { IdeaGenerator } from './components/IdeaGenerator';
import { AiChatAgent } from './components/AiChatAgent';
import { NewProjectModal } from './components/NewProjectModal';

export default function App() {
  const [profiles, setProfiles] = useState<ProjectProfile[]>([]);
  const [activeId, setActiveId] = useState<string>(DEFAULT_PROFILE.id);
  const [activeTab, setActiveTab] = useState<'questionnaire' | 'blueprint' | 'calendar' | 'ideas' | 'chat'>('calendar');
  
  const [isLoadingBlueprint, setIsLoadingBlueprint] = useState<boolean>(false);
  const [isGeneratingCalendar, setIsGeneratingCalendar] = useState<boolean>(false);
  const [isAddingAiPost, setIsAddingAiPost] = useState<boolean>(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState<boolean>(false);

  // Load profiles on mount
  useEffect(() => {
    const loaded = loadAllProfiles();
    setProfiles(loaded);
    const savedActiveId = getActiveProfileId();
    if (loaded.some((p) => p.id === savedActiveId)) {
      setActiveId(savedActiveId);
    } else if (loaded.length > 0) {
      setActiveId(loaded[0].id);
    }
  }, []);

  // Save profiles whenever updated
  const currentProfile = profiles.find((p) => p.id === activeId) || DEFAULT_PROFILE;

  const updateCurrentProfile = (updater: (prev: ProjectProfile) => ProjectProfile) => {
    setProfiles((prevProfiles) => {
      const newProfiles = prevProfiles.map((p) => {
        if (p.id === activeId) {
          const updated = updater(p);
          return { ...updated, updatedAt: new Date().toISOString() };
        }
        return p;
      });
      saveAllProfiles(newProfiles);
      return newProfiles;
    });
  };

  // Switch Active Profile
  const handleSelectProfile = (id: string) => {
    setActiveId(id);
    setActiveProfileId(id);
  };

  // Create New Profile
  const handleCreateNewProject = (title: string, presetSkills?: string) => {
    const newProf: ProjectProfile = {
      id: `proj-${Date.now()}`,
      title: title,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      questionnaire: {
        skills: presetSkills || '',
        targetAudience: '',
        platforms: ['Instagram', 'Telegram'],
        primaryGoal: 'جذب لید و افزایش فالوور',
        toneOfVoice: 'صمیمی و کاربردی',
        weeklyHours: 5,
        monetizationModel: 'پکیج و مشاوره',
        additionalInfo: ''
      },
      calendar: [],
      savedIdeas: []
    };

    const updatedProfiles = [...profiles, newProf];
    setProfiles(updatedProfiles);
    saveAllProfiles(updatedProfiles);
    setActiveId(newProf.id);
    setActiveProfileId(newProf.id);
    setActiveTab('questionnaire');
  };

  // Handle Blueprint Save from Questionnaire
  const handleSaveBlueprint = (questionnaire: QuestionnaireState, blueprint: NicheBlueprint) => {
    updateCurrentProfile((prev) => ({
      ...prev,
      questionnaire,
      blueprint
    }));
    setActiveTab('blueprint');
  };

  // Generate Calendar API
  const handleGenerateCalendar = async (daysCount: number) => {
    if (!currentProfile.blueprint) return;
    setIsGeneratingCalendar(true);

    try {
      const res = await fetch('/api/ai/generate-calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blueprint: currentProfile.blueprint,
          questionnaire: currentProfile.questionnaire,
          daysCount
        })
      });

      const data = await res.json();
      if (data.success && data.posts) {
        const formattedPosts: ContentPost[] = data.posts.map((p: any, idx: number) => ({
          id: `post-${Date.now()}-${idx}`,
          dayNumber: p.dayNumber || idx + 1,
          platform: p.platform || 'Instagram',
          format: p.format || 'Reel',
          title: p.title || 'عنوان پست',
          hook: p.hook || 'قلاب اصلی پست',
          mainScriptOrSlides: p.mainScriptOrSlides || ['اسلاید ۱'],
          callToAction: p.callToAction || 'نظرت رو برام کامنت کن!',
          leadHook: p.leadHook || 'دریافت فایل رایگان در دایرکت',
          caption: p.caption || '',
          hashtags: p.hashtags || [],
          visualPrompt: p.visualPrompt || 'راهنمای ضبط',
          bestPostingTime: p.bestPostingTime || 'ساعت ۲۰:۰۰',
          pillarName: p.pillarName || 'محتوای آموزشی',
          status: 'Planned',
          engagementTips: p.engagementTips || ''
        }));

        updateCurrentProfile((prev) => ({
          ...prev,
          calendar: formattedPosts
        }));
        setActiveTab('calendar');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingCalendar(false);
    }
  };

  // Add Single AI Post
  const handleAddAiPost = async (topic: string, platform: SocialPlatform) => {
    setIsAddingAiPost(true);
    try {
      const res = await fetch('/api/ai/expand-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          platform,
          format: platform === 'Instagram' ? 'Reel' : platform === 'LinkedIn' ? 'Post/Caption' : 'Video',
          niche: currentProfile.blueprint?.nicheName || currentProfile.questionnaire.skills
        })
      });

      const data = await res.json();
      if (data.success && data.post) {
        const p = data.post;
        const nextDay = (currentProfile.calendar || []).length + 1;
        const newPost: ContentPost = {
          id: `post-${Date.now()}`,
          dayNumber: nextDay,
          platform,
          format: platform === 'Instagram' ? 'Reel' : 'Post/Caption',
          title: p.title || topic,
          hook: p.hook || '',
          mainScriptOrSlides: p.mainScriptOrSlides || [],
          callToAction: p.callToAction || '',
          leadHook: p.leadHook || '',
          caption: p.caption || '',
          hashtags: p.hashtags || [],
          visualPrompt: p.visualPrompt || '',
          bestPostingTime: p.bestPostingTime || 'ساعت ۲۱:۰۰',
          pillarName: 'محتوای هوشمند جدید',
          status: 'Planned',
          engagementTips: p.engagementTips || ''
        };

        updateCurrentProfile((prev) => ({
          ...prev,
          calendar: [...prev.calendar, newPost]
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAddingAiPost(false);
    }
  };

  // Save Idea to Profile Bank
  const handleSaveIdea = (idea: ContentIdea) => {
    updateCurrentProfile((prev) => {
      const existing = prev.savedIdeas || [];
      if (existing.some((i) => i.id === idea.id || i.title === idea.title)) return prev;
      return {
        ...prev,
        savedIdeas: [...existing, idea]
      };
    });
  };

  // Remove Idea from Profile Bank
  const handleRemoveIdea = (id: string) => {
    updateCurrentProfile((prev) => ({
      ...prev,
      savedIdeas: (prev.savedIdeas || []).filter((i) => i.id !== id)
    }));
  };

  // Add Idea to Calendar
  const handleAddIdeaToCalendar = async (idea: ContentIdea) => {
    await handleAddAiPost(idea.title, idea.targetPlatform || 'Instagram');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white dir-rtl">
      
      {/* Top Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentProfile={currentProfile}
        allProfiles={profiles}
        onSelectProfile={handleSelectProfile}
        onNewProject={() => setShowNewProjectModal(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto pb-16">
        {activeTab === 'questionnaire' && (
          <QuestionnaireForm
            initialData={currentProfile.questionnaire}
            onSaveBlueprint={handleSaveBlueprint}
            isLoading={isLoadingBlueprint}
            setIsLoading={setIsLoadingBlueprint}
          />
        )}

        {activeTab === 'blueprint' && currentProfile.blueprint && (
          <BlueprintView
            blueprint={currentProfile.blueprint}
            questionnaire={currentProfile.questionnaire}
            onGenerateCalendar={handleGenerateCalendar}
            onEditQuestionnaire={() => setActiveTab('questionnaire')}
            isGeneratingCalendar={isGeneratingCalendar}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            currentProfile={currentProfile}
            onUpdateCalendar={(posts) =>
              updateCurrentProfile((prev) => ({ ...prev, calendar: posts }))
            }
            onAddAiPost={handleAddAiPost}
            isAddingAiPost={isAddingAiPost}
          />
        )}

        {activeTab === 'ideas' && (
          <IdeaGenerator
            currentProfile={currentProfile}
            onSaveIdea={handleSaveIdea}
            onRemoveIdea={handleRemoveIdea}
            onAddIdeaToCalendar={handleAddIdeaToCalendar}
          />
        )}

        {activeTab === 'chat' && (
          <AiChatAgent currentProfile={currentProfile} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>دستیار هوشمند تولید محتوای شبکه‌های اجتماعی | powered by Gemini AI</span>
          <span>پشتیبانی کامل از ساخت تقویم محتوایی، سناریو نویسی و لید مگنت به زبان فارسی</span>
        </div>
      </footer>

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={showNewProjectModal}
        onClose={() => setShowNewProjectModal(false)}
        onCreateProject={handleCreateNewProject}
      />

    </div>
  );
}
