export type SocialPlatform = 'Instagram' | 'LinkedIn' | 'YouTube' | 'Telegram' | 'Twitter' | 'TikTok';
export type PostFormat = 'Reel' | 'Carousel' | 'Post/Caption' | 'Story' | 'Video' | 'Article';
export type PostStatus = 'Planned' | 'Draft' | 'Ready' | 'Published';

export interface QuestionnaireState {
  skills: string;
  targetAudience: string;
  platforms: SocialPlatform[];
  primaryGoal: string;
  toneOfVoice: string;
  weeklyHours: number;
  monetizationModel: string;
  additionalInfo: string;
}

export interface ContentPillar {
  name: string;
  percentage: number;
  description: string;
  exampleTopics: string[];
}

export interface NicheBlueprint {
  nicheName: string;
  subNiche: string;
  audienceAvatar: string;
  valueProposition: string;
  contentPillars: ContentPillar[];
  suggestedBio: {
    instagram?: string;
    linkedin?: string;
    telegram?: string;
    youtube?: string;
  };
  leadMagnetIdeas: string[];
  monetizationTips: string[];
}

export interface ContentPost {
  id: string;
  dayNumber: number;
  dateStr?: string;
  platform: SocialPlatform;
  format: PostFormat;
  title: string;
  hook: string;
  mainScriptOrSlides: string | string[];
  callToAction: string;
  leadHook: string;
  caption: string;
  hashtags: string[];
  visualPrompt: string;
  bestPostingTime: string;
  pillarName: string;
  status: PostStatus;
  engagementTips?: string;
}

export interface ContentIdea {
  id: string;
  title: string;
  category: string;
  description: string;
  hook: string;
  targetPlatform: SocialPlatform;
}

export interface ProjectProfile {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  questionnaire: QuestionnaireState;
  blueprint?: NicheBlueprint;
  calendar: ContentPost[];
  savedIdeas: ContentIdea[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
}
