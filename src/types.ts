export type AIMode = 'reflect' | 'summarize' | 'brainstorm' | 'action_plan';

export type CognitivePersona =
  | 'socratic'
  | 'stoic'
  | 'creative'
  | 'empath'
  | 'strategist';

export type MoodAura =
  | 'clarity'
  | 'gratitude'
  | 'determination'
  | 'peace'
  | 'curiosity'
  | 'vulnerability'
  | 'overwhelm';

export type SoundscapeType = 'none' | 'alpha-wave' | 'rain' | 'forest-528' | 'hearth';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  personaUsed?: CognitivePersona;
}

export interface JournalInteraction {
  id: string;
  userId: string;
  title: string;
  category: 'Reflection' | 'Brainstorm' | 'Strategy' | 'Gratitude' | 'Personal Growth' | 'Wellness' | string;
  prompt: string;
  response: string;
  bodyMarkdown?: string;
  entryDate?: string;
  weather?: string;
  location?: string;
  templateId?: string;
  summary?: string;
  keyTakeaways?: string[];
  tags: string[];
  turns: ChatMessage[];
  persona?: CognitivePersona;
  moodAura?: MoodAura;
  moodScore?: number; // 1 to 10
  wordCount?: number;
  pinned?: boolean;
  followUpSuggestion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface CognitiveDigest {
  overallTheme: string;
  emotionalTrajectory: string;
  dominantMood: MoodAura;
  breakthroughInsights: string[];
  recommendedFocus: string;
  entriesAnalyzed: number;
}
