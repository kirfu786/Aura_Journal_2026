import React, { useState, useEffect, useRef } from 'react';
import {
  UserProfile,
  JournalInteraction,
  CognitivePersona,
  MoodAura,
  ChatMessage,
  SoundscapeType,
} from '../types';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import {
  Sparkles,
  Send,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Star,
  Download,
  Trash2,
  Sun,
  Moon,
  Check,
  Calendar as CalendarIcon,
  Smile,
  ChevronDown,
  Copy,
  PanelLeft,
  Plus,
  Brain,
  Lightbulb,
  MessageSquare,
  FileText,
  RefreshCw,
  Sliders,
  Volume1,
  Sparkle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Markdown from 'react-markdown';
import { soundscapes } from '../utils/audioSoundscapes';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface JournalEditorProps {
  user: UserProfile;
  activeInteraction: JournalInteraction | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSaveComplete: (savedItem: JournalInteraction) => void;
  onDeleteComplete: (id: string) => void;
  onNewEntryRequest: () => void;
  onToggleSidebar: () => void;
  isSidebarOpen?: boolean;
}

export const PERSONA_CONFIG: Record<
  CognitivePersona,
  {
    name: string;
    subtitle: string;
    icon: string;
    badge: string;
    accent: string;
    description: string;
  }
> = {
  empath: {
    name: 'Compassionate Mirror',
    subtitle: 'Warmth & Validation',
    icon: '🌸',
    badge: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    accent: 'from-rose-500 to-pink-500',
    description: 'Gentle, non-judgmental space for emotional processing, validating feelings, and cultivating self-kindness.',
  },
  stoic: {
    name: 'Stoic Philosopher',
    subtitle: 'Resilience & Control',
    icon: '🏛️',
    badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    accent: 'from-amber-500 to-orange-500',
    description: 'Grounds your reflections in ancient wisdom, separating what is within your control from what is not.',
  },
  socratic: {
    name: 'Socratic Inquirer',
    subtitle: 'Assumptions & Depth',
    icon: '🔍',
    badge: 'bg-teal-500/10 text-teal-500 border-teal-500/20',
    accent: 'from-teal-500 to-emerald-500',
    description: 'Probes the underlying assumptions and hidden beliefs behind your thoughts through deep clarifying questions.',
  },
  creative: {
    name: 'Creative Catalyst',
    subtitle: 'Lateral Reframing',
    icon: '⚡',
    badge: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
    accent: 'from-violet-500 to-purple-500',
    description: 'Ignites non-linear thinking, vivid metaphors, poetic connections, and fresh unexpected perspectives.',
  },
  strategist: {
    name: 'Strategic Architect',
    subtitle: 'Clarity & Execution',
    icon: '🎯',
    badge: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
    accent: 'from-sky-500 to-blue-500',
    description: 'Transforms raw observations into structured priorities, high-leverage decisions, and actionable next steps.',
  },
};

export const MOOD_AURA_META: Record<
  MoodAura,
  {
    label: string;
    icon: string;
    dot: string;
    badgeLight: string;
    badgeDark: string;
  }
> = {
  clarity: {
    label: 'Clarity',
    icon: '✨',
    dot: 'bg-teal-400',
    badgeLight: 'bg-teal-50 text-teal-900 border-teal-200',
    badgeDark: 'bg-teal-950/70 text-teal-300 border-teal-800',
  },
  gratitude: {
    label: 'Gratitude',
    icon: '🧡',
    dot: 'bg-amber-400',
    badgeLight: 'bg-amber-50 text-amber-900 border-amber-200',
    badgeDark: 'bg-amber-950/70 text-amber-300 border-amber-800',
  },
  determination: {
    label: 'Focus',
    icon: '🔥',
    dot: 'bg-orange-400',
    badgeLight: 'bg-orange-50 text-orange-900 border-orange-200',
    badgeDark: 'bg-orange-950/70 text-orange-300 border-orange-800',
  },
  peace: {
    label: 'Inner Peace',
    icon: '🌊',
    dot: 'bg-sky-400',
    badgeLight: 'bg-sky-50 text-sky-900 border-sky-200',
    badgeDark: 'bg-sky-950/70 text-sky-300 border-sky-800',
  },
  curiosity: {
    label: 'Curiosity',
    icon: '⚡',
    dot: 'bg-violet-400',
    badgeLight: 'bg-violet-50 text-violet-900 border-violet-200',
    badgeDark: 'bg-violet-950/70 text-violet-300 border-violet-800',
  },
  vulnerability: {
    label: 'Heartfelt',
    icon: '🌸',
    dot: 'bg-rose-400',
    badgeLight: 'bg-rose-50 text-rose-900 border-rose-200',
    badgeDark: 'bg-rose-950/70 text-rose-300 border-rose-800',
  },
  overwhelm: {
    label: 'Release',
    icon: '🌌',
    dot: 'bg-indigo-400',
    badgeLight: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    badgeDark: 'bg-indigo-950/70 text-indigo-300 border-indigo-800',
  },
};

const STARTER_PROMPTS = [
  {
    title: 'Daily Mindful Reflection',
    icon: '🌅',
    category: 'Reflection',
    mood: 'clarity' as MoodAura,
    prompt: 'What was the most meaningful moment of today, and what did it teach me about what truly matters to me?',
  },
  {
    title: 'Gratitude & Abundance',
    icon: '🧡',
    category: 'Gratitude',
    mood: 'gratitude' as MoodAura,
    prompt: 'Three specific small things I am deeply grateful for today, and why they brought a smile to my heart:',
  },
  {
    title: 'Untangling a Dilemma',
    icon: '💡',
    category: 'Strategy',
    mood: 'determination' as MoodAura,
    prompt: 'Here is a situation weighing on my mind right now. Help me break it down into what I control and what I must let go:',
  },
  {
    title: 'Evening Unwind & Wins',
    icon: '🌙',
    category: 'Wellness',
    mood: 'peace' as MoodAura,
    prompt: 'How did I grow today? What is one win I want to celebrate before resting my mind tonight?',
  },
  {
    title: 'Unpacking an Emotion',
    icon: '🌸',
    category: 'Personal Growth',
    mood: 'vulnerability' as MoodAura,
    prompt: 'I am currently experiencing a complex emotion. Let me write freely about where it is coming from without any self-judgment:',
  },
  {
    title: 'Creative Idea Spark',
    icon: '⚡',
    category: 'Brainstorm',
    mood: 'curiosity' as MoodAura,
    prompt: 'An unexpected idea or curiosity that crossed my path recently that I want to explore deeper:',
  },
];

export const JournalEditor: React.FC<JournalEditorProps> = ({
  user,
  activeInteraction,
  theme,
  onToggleTheme,
  onSaveComplete,
  onDeleteComplete,
  onNewEntryRequest,
  onToggleSidebar,
  isSidebarOpen = true,
}) => {
  const isDark = theme === 'dark';

  // Entry State
  const [entryId, setEntryId] = useState<string>(() => activeInteraction?.id || `entry_${Date.now()}`);
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('Reflection');
  const [moodAura, setMoodAura] = useState<MoodAura>('clarity');
  const [moodScore, setMoodScore] = useState<number>(8);
  const [tags, setTags] = useState<string[]>([]);
  const [pinned, setPinned] = useState<boolean>(false);
  const [turns, setTurns] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>([]);
  const [followUpSuggestion, setFollowUpSuggestion] = useState<string>('');
  const [selectedPersona, setSelectedPersona] = useState<CognitivePersona>('empath');

  // Input & View States
  const [inputText, setInputText] = useState<string>('');
  const [isAiStreaming, setIsAiStreaming] = useState<boolean>(false);
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [viewMode, setViewMode] = useState<'conversation' | 'canvas'>('conversation');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Dropdown states
  const [showPersonaMenu, setShowPersonaMenu] = useState<boolean>(false);
  const [showMoodMenu, setShowMoodMenu] = useState<boolean>(false);
  const [showSoundscapeMenu, setShowSoundscapeMenu] = useState<boolean>(false);
  const [activeSoundscape, setActiveSoundscape] = useState<SoundscapeType>('none');
  const [soundVolume, setSoundVolume] = useState<number>(30);

  // Speech Recognition State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  // DOM Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Synchronize when activeInteraction changes
  useEffect(() => {
    if (activeInteraction) {
      setEntryId(activeInteraction.id);
      setTitle(activeInteraction.title || '');
      setCategory(activeInteraction.category || 'Reflection');
      setMoodAura(activeInteraction.moodAura || 'clarity');
      setMoodScore(activeInteraction.moodScore || 8);
      setTags(activeInteraction.tags || []);
      setPinned(!!activeInteraction.pinned);
      setSummary(activeInteraction.summary || '');
      setKeyTakeaways(activeInteraction.keyTakeaways || []);
      setFollowUpSuggestion(activeInteraction.followUpSuggestion || '');
      setSelectedPersona(activeInteraction.persona || 'empath');

      // Initialize turns if existing, or fallback to prompt/response
      if (activeInteraction.turns && activeInteraction.turns.length > 0) {
        setTurns(activeInteraction.turns);
      } else if (activeInteraction.prompt || activeInteraction.bodyMarkdown) {
        const initialText = activeInteraction.bodyMarkdown || activeInteraction.prompt;
        const initialTurns: ChatMessage[] = [
          {
            id: `turn_u_${Date.now()}`,
            role: 'user',
            text: initialText,
            timestamp: activeInteraction.createdAt || new Date().toISOString(),
          },
        ];
        if (activeInteraction.response) {
          initialTurns.push({
            id: `turn_m_${Date.now() + 1}`,
            role: 'model',
            text: activeInteraction.response,
            timestamp: activeInteraction.createdAt || new Date().toISOString(),
            personaUsed: activeInteraction.persona || 'empath',
          });
        }
        setTurns(initialTurns);
      } else {
        setTurns([]);
      }
      setSaveStatus('saved');
    } else {
      // Fresh new entry
      setEntryId(`entry_${Date.now()}`);
      setTitle('');
      setCategory('Reflection');
      setMoodAura('clarity');
      setMoodScore(8);
      setTags([]);
      setPinned(false);
      setTurns([]);
      setSummary('');
      setKeyTakeaways([]);
      setFollowUpSuggestion('');
      setSelectedPersona('empath');
      setSaveStatus('saved');
    }
  }, [activeInteraction]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (viewMode === 'conversation') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, isAiStreaming, viewMode]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputText]);

  // Web Speech API Initialization
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = 'en-US';

      recog.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setInputText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
        }
      };

      recog.onerror = (e: any) => {
        console.error('Speech recognition error:', e);
        setIsRecording(false);
      };

      recog.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recog;
    }
  }, []);

  const toggleVoiceRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Recording start error:', err);
      }
    }
  };

  // Soundscape Player
  const handleToggleSoundscape = (type: SoundscapeType) => {
    if (activeSoundscape === type) {
      soundscapes.stop();
      setActiveSoundscape('none');
    } else {
      soundscapes.play(type);
      setActiveSoundscape(type);
    }
  };

  const handleVolumeChange = (newVal: number) => {
    setSoundVolume(newVal);
    soundscapes.setVolume(newVal / 100);
  };

  // Build sanitized object for Firestore persistence
  const buildInteractionPayload = (
    currentTurns: ChatMessage[],
    currentSummary: string,
    currentTakeaways: string[],
    currentMoodAura: MoodAura,
    currentScore: number,
    currentTitle: string,
    currentFollowUp: string
  ): JournalInteraction => {
    const promptText = currentTurns.filter((t) => t.role === 'user').map((t) => t.text).join('\n\n');
    const responseText = currentTurns.filter((t) => t.role === 'model').map((t) => t.text).join('\n\n');
    const now = new Date().toISOString();

    const interaction: JournalInteraction = {
      id: entryId,
      userId: user.uid,
      title: currentTitle.trim() || generateDefaultTitle(promptText),
      category,
      prompt: promptText,
      response: responseText,
      bodyMarkdown: promptText,
      entryDate: activeInteraction?.entryDate || now.split('T')[0],
      summary: currentSummary,
      keyTakeaways: currentTakeaways,
      tags,
      turns: currentTurns,
      persona: selectedPersona,
      moodAura: currentMoodAura,
      moodScore: currentScore,
      wordCount: promptText.split(/\s+/).filter(Boolean).length,
      pinned,
      followUpSuggestion: currentFollowUp,
      createdAt: activeInteraction?.createdAt || now,
      updatedAt: now,
    };

    return interaction;
  };

  const generateDefaultTitle = (text: string): string => {
    if (!text.trim()) return 'Personal Reflection';
    const firstLine = text.trim().split('\n')[0].replace(/[#*`]/g, '').trim();
    if (firstLine.length <= 40) return firstLine;
    return `${firstLine.substring(0, 37)}...`;
  };

  // Save to Cloud Firestore
  const saveToFirestore = async (
    currentTurns = turns,
    currentSummary = summary,
    currentTakeaways = keyTakeaways,
    currentMood = moodAura,
    currentScore = moodScore,
    currentTitle = title,
    currentFollowUp = followUpSuggestion
  ) => {
    if (!user) return;
    try {
      setSaveStatus('saving');
      const payload = buildInteractionPayload(
        currentTurns,
        currentSummary,
        currentTakeaways,
        currentMood,
        currentScore,
        currentTitle,
        currentFollowUp
      );

      // Strip any undefined keys
      const cleanData = JSON.parse(JSON.stringify(payload));
      const docRef = doc(db, 'users', user.uid, 'interactions', entryId);
      await setDoc(docRef, cleanData, { merge: true });

      setSaveStatus('saved');
      onSaveComplete(payload);
    } catch (err: any) {
      console.error('Save to Firestore error:', err);
      setSaveStatus('unsaved');
      setErrorMessage(`Failed to save: ${err?.message || 'Database error'}`);
    }
  };

  // Submit Prompt to Gemini Conversational Mirror
  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt || inputText).trim();
    if (!textToSend || isAiStreaming) return;

    setInputText('');
    setErrorMessage(null);

    const userMessage: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toISOString(),
    };

    const newTurns = [...turns, userMessage];
    setTurns(newTurns);
    setIsAiStreaming(true);

    // Auto update title if this is the first turn
    let computedTitle = title;
    if (!computedTitle) {
      computedTitle = generateDefaultTitle(textToSend);
      setTitle(computedTitle);
    }

    try {
      // Build conversation history for API
      const historyPayload = newTurns.map((turn) => ({
        role: turn.role,
        text: turn.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: historyPayload,
          persona: selectedPersona,
          prompt: textToSend,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gemini responded with status: ${res.status}`);
      }

      const data = await res.json();
      const replyText = data.response || data.text || 'I have reflected on your thought with mindfulness and care.';

      const modelMessage: ChatMessage = {
        id: `msg_m_${Date.now() + 1}`,
        role: 'model',
        text: replyText,
        timestamp: new Date().toISOString(),
        personaUsed: selectedPersona,
      };

      const finalTurns = [...newTurns, modelMessage];
      setTurns(finalTurns);

      // Auto-save to Firestore
      await saveToFirestore(finalTurns, summary, keyTakeaways, moodAura, moodScore, computedTitle, followUpSuggestion);
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMessage(`Gemini connection issue: ${err?.message || 'Please check network connection'}`);
      // Still save the user's thought even if AI failed
      await saveToFirestore(newTurns, summary, keyTakeaways, moodAura, moodScore, computedTitle, followUpSuggestion);
    } finally {
      setIsAiStreaming(false);
    }
  };

  // Synthesize Entry using Gemini
  const handleSynthesizeEntry = async () => {
    if (turns.length === 0 && !inputText.trim()) {
      setErrorMessage('Write a reflection or chat with Gemini before synthesizing.');
      return;
    }

    try {
      setIsSynthesizing(true);
      setErrorMessage(null);

      const conversationText = turns
        .map((t) => `${t.role === 'user' ? 'Journalist' : 'Gemini'}: ${t.text}`)
        .join('\n\n');

      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: conversationText,
          conversationText,
          title: title.trim(),
          category,
        }),
      });

      if (!res.ok) {
        throw new Error(`Synthesis failed with status: ${res.status}`);
      }

      const data = await res.json();
      const extractedSummary = data.summary || data.data?.summary || '';
      const extractedTakeaways = data.keyTakeaways || data.data?.keyTakeaways || [];
      const extractedMood = data.moodAura || data.data?.moodAura;
      const extractedScore = data.moodScore || data.data?.moodScore;
      const extractedFollowUp = data.followUpSuggestion || data.data?.followUpSuggestion;
      const extractedTitle = data.suggestedTitle || data.data?.suggestedTitle;
      const extractedTags = data.suggestedTags || data.data?.suggestedTags;

      setSummary(extractedSummary);
      setKeyTakeaways(extractedTakeaways);
      if (extractedMood) setMoodAura(extractedMood);
      if (extractedScore) setMoodScore(extractedScore);
      if (extractedFollowUp) setFollowUpSuggestion(extractedFollowUp);
      if (!title && extractedTitle) setTitle(extractedTitle);
      if (Array.isArray(extractedTags) && extractedTags.length > 0) {
        setTags((prev) => Array.from(new Set([...prev, ...extractedTags])));
      }

      // Celebratory Confetti
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // ignore
      }

      // Auto-save insights to Firestore
      await saveToFirestore(
        turns,
        extractedSummary,
        extractedTakeaways,
        extractedMood || moodAura,
        extractedScore || moodScore,
        title || extractedTitle || 'Personal Reflection',
        extractedFollowUp || followUpSuggestion
      );
    } catch (err: any) {
      console.error('Synthesis error:', err);
      setErrorMessage(`Synthesis failed: ${err?.message || 'Server error'}`);
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Copy helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Delete Current Entry Trigger (opens in-app modal)
  const handleDeleteEntry = () => {
    setIsDeleteDialogOpen(true);
  };

  // Perform permanent delete
  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      if (user?.uid && entryId) {
        const docRef = doc(db, 'users', user.uid, 'interactions', entryId);
        await deleteDoc(docRef);
      }
      setIsDeleteDialogOpen(false);
      onDeleteComplete(entryId);
    } catch (err: any) {
      console.error('Delete error:', err);
      setErrorMessage(`Could not delete reflection: ${err?.message || 'Database permission error'}`);
      setIsDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  // Export entry
  const handleExport = (format: 'md' | 'txt' | 'json') => {
    const fullConversation = turns
      .map((t) => `### ${t.role === 'user' ? 'Your Reflection' : 'Gemini Guidance'} (${t.timestamp.slice(0, 10)})\n\n${t.text}`)
      .join('\n\n---\n\n');

    let content = '';
    let mimeType = 'text/plain';
    let filename = `${(title || 'gemini_journal').toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

    if (format === 'md') {
      content = `# ${title || 'Personal Reflection'}\n\n` +
        `**Date**: ${activeInteraction?.entryDate || new Date().toISOString().slice(0, 10)}\n` +
        `**Mood Aura**: ${moodAura} (Score: ${moodScore}/10)\n` +
        `**Category**: ${category}\n\n` +
        (summary ? `## Cognitive Summary\n${summary}\n\n` : '') +
        (keyTakeaways.length > 0 ? `## Breakthrough Insights\n${keyTakeaways.map((k) => `- ${k}`).join('\n')}\n\n` : '') +
        `## Conversation & Journal Stream\n\n${fullConversation}\n\n` +
        (followUpSuggestion ? `## Forward Reflection\n> ${followUpSuggestion}\n` : '');
      mimeType = 'text/markdown';
      filename += '.md';
    } else if (format === 'txt') {
      content = `${title || 'Personal Reflection'}\n` +
        `Date: ${activeInteraction?.entryDate || new Date().toISOString().slice(0, 10)}\n` +
        `Mood: ${moodAura}\n\n` +
        `--- SUMMARY ---\n${summary || 'None'}\n\n` +
        `--- CONVERSATION ---\n${turns.map((t) => `${t.role === 'user' ? 'Me' : 'Gemini'}: ${t.text}`).join('\n\n')}\n`;
      filename += '.txt';
    } else {
      content = JSON.stringify(
        buildInteractionPayload(turns, summary, keyTakeaways, moodAura, moodScore, title, followUpSuggestion),
        null,
        2
      );
      mimeType = 'application/json';
      filename += '.json';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Time of Day greeting
  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div
      id="gemini-journal-container"
      className={`relative flex h-full w-full flex-col overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-900'
      }`}
    >
      {/* Top Seamless Minimal Navigation Header */}
      <header
        className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-2.5 backdrop-blur-md transition-colors ${
          isDark
            ? 'border-stone-850 bg-stone-950/85 text-stone-200'
            : 'border-stone-200/80 bg-stone-50/85 text-stone-800'
        }`}
      >
        {/* Left: Sidebar Toggle & App / Entry Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="toggle-sidebar-btn"
            onClick={onToggleSidebar}
            className={`rounded-xl p-2 transition cursor-pointer ${
              isDark
                ? 'hover:bg-stone-850 text-stone-300 hover:text-stone-100'
                : 'hover:bg-stone-200/70 text-stone-600 hover:text-stone-900'
            }`}
            title={isSidebarOpen ? 'Collapse Memories Sidebar' : 'Open Memories Sidebar'}
          >
            <PanelLeft className="h-4.5 w-4.5" />
          </button>

          {/* Gemini Sparkle Brand Icon */}
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-xs">
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>

          {/* Editable Entry Title */}
          <div className="flex items-center gap-2 min-w-0">
            <input
              id="entry-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSaveStatus('unsaved');
              }}
              onBlur={() => saveToFirestore(turns, summary, keyTakeaways, moodAura, moodScore, title, followUpSuggestion)}
              placeholder="Untitled Reflection..."
              className={`font-serif-heading text-sm sm:text-base font-bold bg-transparent focus:outline-none border-b border-transparent focus:border-amber-500/50 truncate max-w-[150px] sm:max-w-[280px] md:max-w-[380px] transition ${
                isDark ? 'text-stone-100 placeholder:text-stone-500' : 'text-stone-900 placeholder:text-stone-400'
              }`}
            />

            {/* Sync status indicator */}
            <span
              className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
                saveStatus === 'saved'
                  ? isDark
                    ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/60'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : isDark
                  ? 'bg-amber-950/60 text-amber-400 border border-amber-900/60'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${saveStatus === 'saved' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
              <span>{saveStatus === 'saved' ? 'Synced' : 'Unsaved'}</span>
            </span>
          </div>
        </div>

        {/* Center/Right: Action Tools (New Entry, Synthesize, Focus Sound, Theme, Options) */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* View Mode Toggle: Stream vs Canvas */}
          <div className={`hidden md:flex rounded-xl p-0.5 text-xs border ${
            isDark ? 'bg-stone-900 border-stone-800' : 'bg-stone-200/60 border-stone-300/60'
          }`}>
            <button
              onClick={() => setViewMode('conversation')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                viewMode === 'conversation'
                  ? isDark ? 'bg-stone-800 text-stone-100 shadow-xs' : 'bg-white text-stone-900 shadow-xs'
                  : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Conversational Dialogue Stream"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Dialogue</span>
            </button>
            <button
              onClick={() => setViewMode('canvas')}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                viewMode === 'canvas'
                  ? isDark ? 'bg-stone-800 text-stone-100 shadow-xs' : 'bg-white text-stone-900 shadow-xs'
                  : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
              }`}
              title="Full Manuscript Canvas"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Canvas</span>
            </button>
          </div>

          {/* Synthesize Button */}
          <button
            id="synthesize-entry-btn"
            onClick={handleSynthesizeEntry}
            disabled={isSynthesizing || (turns.length === 0 && !inputText.trim())}
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 py-1.5 text-xs font-semibold shadow-xs transition active:scale-95 disabled:opacity-40 cursor-pointer ${
              isDark
                ? 'border-indigo-500/40 bg-gradient-to-r from-indigo-950/70 to-purple-950/70 text-indigo-300 hover:border-indigo-400'
                : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300'
            }`}
            title="Synthesize breakthrough insights and mood with Gemini"
          >
            <Sparkles className={`h-3.5 w-3.5 text-indigo-400 ${isSynthesizing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isSynthesizing ? 'Synthesizing...' : 'Synthesize'}</span>
          </button>

          {/* New Entry Button */}
          <button
            id="header-new-entry-btn"
            onClick={onNewEntryRequest}
            className={`flex items-center gap-1 rounded-xl p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-semibold transition cursor-pointer ${
              isDark
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
                : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
            }`}
            title="Start Fresh Reflection"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New</span>
          </button>

          {/* Soundscape Focus Audio Player Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSoundscapeMenu(!showSoundscapeMenu)}
              className={`rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
                activeSoundscape !== 'none'
                  ? isDark
                    ? 'border-amber-500/60 bg-amber-950/60 text-amber-400'
                    : 'border-amber-300 bg-amber-50 text-amber-800'
                  : isDark
                  ? 'border-stone-800 hover:bg-stone-850 text-stone-400'
                  : 'border-stone-200 hover:bg-stone-100 text-stone-600'
              }`}
              title="Ambient Focus Soundscapes"
            >
              {activeSoundscape !== 'none' ? <Volume2 className="h-4 w-4 animate-pulse" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {showSoundscapeMenu && (
              <div
                className={`absolute right-0 mt-2 w-56 rounded-2xl border p-3 shadow-2xl z-50 transition-all ${
                  isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
                }`}
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-200 dark:border-stone-800">
                  <span className="text-xs font-bold font-serif-heading">Focus Soundscapes</span>
                  <span className="text-[10px] text-amber-500 font-mono">Web Audio</span>
                </div>
                <div className="space-y-1 text-xs">
                  {[
                    { id: 'none' as SoundscapeType, label: 'Silent Flow', icon: '🔇' },
                    { id: 'alpha-wave' as SoundscapeType, label: 'Alpha Wave (10Hz)', icon: '🧠' },
                    { id: 'rain' as SoundscapeType, label: 'Gentle Rain Sanctuary', icon: '🌧️' },
                    { id: 'forest-528' as SoundscapeType, label: '528Hz Miracle Resonance', icon: '🌲' },
                    { id: 'hearth' as SoundscapeType, label: 'Hearth Fireside', icon: '🪵' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        handleToggleSoundscape(s.id);
                        if (s.id === 'none') setShowSoundscapeMenu(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition cursor-pointer ${
                        activeSoundscape === s.id
                          ? isDark
                            ? 'bg-amber-950/60 text-amber-300 font-semibold'
                            : 'bg-amber-50 text-amber-900 font-semibold'
                          : isDark
                          ? 'hover:bg-stone-800 text-stone-300'
                          : 'hover:bg-stone-100 text-stone-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{s.icon}</span>
                        <span>{s.label}</span>
                      </span>
                      {activeSoundscape === s.id && <Check className="h-3.5 w-3.5 text-amber-400" />}
                    </button>
                  ))}
                </div>

                {activeSoundscape !== 'none' && (
                  <div className="mt-3 pt-2 border-t border-stone-200 dark:border-stone-800">
                    <div className="flex items-center justify-between text-[11px] text-stone-400 mb-1">
                      <span>Volume</span>
                      <span>{soundVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={soundVolume}
                      onChange={(e) => handleVolumeChange(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer h-1.5 bg-stone-200 dark:bg-stone-800 rounded-lg"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Star / Pin Button */}
          <button
            onClick={() => {
              const nextPinned = !pinned;
              setPinned(nextPinned);
              saveToFirestore(turns, summary, keyTakeaways, moodAura, moodScore, title, followUpSuggestion);
            }}
            className={`rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
              pinned
                ? isDark
                  ? 'border-amber-500/60 bg-amber-950/60 text-amber-400'
                  : 'border-amber-300 bg-amber-50 text-amber-800'
                : isDark
                ? 'border-stone-800 hover:bg-stone-850 text-stone-400'
                : 'border-stone-200 hover:bg-stone-100 text-stone-600'
            }`}
            title={pinned ? 'Unstar Entry' : 'Star Entry'}
          >
            <Star className={`h-4 w-4 ${pinned ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>

          {/* Export Dropdown */}
          <button
            onClick={() => handleExport('md')}
            className={`rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
              isDark ? 'border-stone-800 hover:bg-stone-850 text-stone-400' : 'border-stone-200 hover:bg-stone-100 text-stone-600'
            }`}
            title="Download Markdown Document"
          >
            <Download className="h-4 w-4" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className={`rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
              isDark ? 'border-stone-800 text-amber-300 hover:bg-stone-850' : 'border-stone-200 text-stone-600 hover:bg-stone-100'
            }`}
            title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Delete Button (for active reflection or current draft) */}
          {(turns.length > 0 || Boolean(activeInteraction) || title.trim() !== '' || summary.trim() !== '') && (
            <button
              onClick={handleDeleteEntry}
              className={`rounded-xl p-1.5 sm:p-2 border transition cursor-pointer ${
                isDark ? 'border-stone-800 hover:bg-rose-950/50 text-stone-500 hover:text-rose-400' : 'border-stone-200 hover:bg-rose-50 text-stone-400 hover:text-rose-600'
              }`}
              title="Delete this reflection"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Error Alert Banner */}
      {errorMessage && (
        <div className="mx-auto mt-2 max-w-3xl px-4 w-full">
          <div className={`flex items-center justify-between rounded-2xl border p-3 text-xs shadow-md ${
            isDark ? 'bg-rose-950/80 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="ml-2 font-bold cursor-pointer hover:opacity-75">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Centered Stream Body (Max-W-3XL - No unnecessary spaces) */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
        <div className="mx-auto max-w-3xl w-full flex flex-col space-y-6">

          {/* View Mode: Conversation Stream (Default) */}
          {viewMode === 'conversation' && (
            <>
              {/* Empty / Fresh Entry Welcome Stage */}
              {turns.length === 0 && (
                <div className="py-6 sm:py-10 flex flex-col items-center text-center space-y-6 animate-fade-in">
                  {/* Gemini Glowing Badge */}
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-xl shadow-amber-500/10">
                    <Sparkles className="h-8 w-8" />
                  </div>

                  <div className="space-y-2 max-w-md">
                    <h2 className="text-2xl sm:text-3xl font-serif-heading font-bold tracking-tight">
                      {getTimeGreeting()}, {user.displayName ? user.displayName.split(' ')[0] : 'friend'}.
                    </h2>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
                      What thoughts or reflections are resting on your mind? Share a single sentence, unpack a dilemma, or free-flow write.
                    </p>
                  </div>

                  {/* Mood Aura Selection Pill Row */}
                  <div className="w-full pt-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-2">
                      Set Your Current Emotional Aura
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {(Object.keys(MOOD_AURA_META) as MoodAura[]).map((mKey) => {
                        const meta = MOOD_AURA_META[mKey];
                        const isSelected = moodAura === mKey;
                        return (
                          <button
                            key={mKey}
                            onClick={() => {
                              setMoodAura(mKey);
                              saveToFirestore(turns, summary, keyTakeaways, mKey, moodScore, title, followUpSuggestion);
                            }}
                            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium border transition cursor-pointer ${
                              isSelected
                                ? isDark
                                  ? `${meta.badgeDark} ring-2 ring-amber-400 font-bold shadow-md`
                                  : `${meta.badgeLight} ring-2 ring-amber-500 font-bold shadow-md`
                                : isDark
                                ? 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                                : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                            }`}
                          >
                            <span>{meta.icon}</span>
                            <span>{meta.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Starter Prompt Cards Grid (2-column on desktop, 1 on mobile) */}
                  <div className="w-full pt-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-3 text-left">
                      Inspirational Starting Points
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                      {STARTER_PROMPTS.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setTitle(p.title);
                            setCategory(p.category);
                            setMoodAura(p.mood);
                            setInputText(p.prompt);
                            textareaRef.current?.focus();
                          }}
                          className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition hover:scale-[1.01] active:scale-[0.99] cursor-pointer shadow-xs ${
                            isDark
                              ? 'border-stone-850 bg-stone-900/90 hover:border-amber-500/50 hover:bg-stone-850'
                              : 'border-stone-200 bg-white hover:border-amber-300 hover:bg-amber-50/40'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-base">{p.icon}</span>
                            <span className="text-xs font-bold font-serif-heading">{p.title}</span>
                          </div>
                          <p className={`text-xs line-clamp-2 leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
                            {p.prompt}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Turns Stream (User Thought & Gemini Reflection) */}
              {turns.map((turn, index) => {
                const isUser = turn.role === 'user';
                const personaMeta = turn.personaUsed ? PERSONA_CONFIG[turn.personaUsed] : PERSONA_CONFIG[selectedPersona];

                return (
                  <div
                    key={turn.id || index}
                    className={`flex flex-col space-y-2.5 transition ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    {/* Speaker Header */}
                    <div className="flex items-center gap-2 px-1 text-xs">
                      {isUser ? (
                        <>
                          <span className={`text-[11px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                            {new Date(turn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="font-semibold">{user.displayName || 'You'}</span>
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-800 text-stone-200 text-[10px] font-bold">
                            {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-xs">
                            <Sparkles className="h-3.5 w-3.5" />
                          </div>
                          <span className="font-bold font-serif-heading">Gemini</span>
                          {turn.personaUsed && (
                            <span className={`rounded-md px-1.5 py-0.2 text-[10px] font-medium border ${personaMeta.badge}`}>
                              {personaMeta.icon} {personaMeta.name}
                            </span>
                          )}
                          <span className={`text-[11px] ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                            {new Date(turn.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Message Bubble Card */}
                    <div
                      className={`relative max-w-[92%] sm:max-w-[85%] rounded-3xl p-4 sm:p-5 shadow-xs leading-relaxed text-sm ${
                        isUser
                          ? isDark
                            ? 'bg-amber-950/40 border border-amber-800/60 text-stone-100 rounded-tr-sm'
                            : 'bg-amber-50/80 border border-amber-200 text-stone-900 rounded-tr-sm'
                          : isDark
                          ? 'bg-stone-900 border border-stone-800 text-stone-100 rounded-tl-sm'
                          : 'bg-white border border-stone-200 text-stone-900 rounded-tl-sm'
                      }`}
                    >
                      {/* Markdown rendered body */}
                      <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed">
                        <Markdown>{turn.text}</Markdown>
                      </div>

                      {/* Quick Action bar on each message */}
                      <div className="mt-3 pt-2 flex items-center justify-end gap-2 border-t border-stone-200/40 dark:border-stone-800/60 text-xs">
                        <button
                          onClick={() => handleCopy(turn.text, turn.id)}
                          className={`flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] transition cursor-pointer ${
                            isDark ? 'text-stone-400 hover:text-stone-200 hover:bg-stone-800' : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
                          }`}
                          title="Copy text"
                        >
                          {copiedId === turn.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedId === turn.id ? 'Copied' : 'Copy'}</span>
                        </button>

                        {!isUser && (
                          <button
                            onClick={() => {
                              setInputText(`Deepen this thought: "${turn.text.slice(0, 80)}..."`);
                              textareaRef.current?.focus();
                            }}
                            className={`flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] transition cursor-pointer ${
                              isDark ? 'text-amber-400 hover:bg-amber-950/60' : 'text-amber-800 hover:bg-amber-50'
                            }`}
                          >
                            <Sparkle className="h-3 w-3" />
                            <span>Inquire deeper</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Streaming Indicator */}
              {isAiStreaming && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white animate-pulse">
                    <Sparkles className="h-3.5 w-3.5 animate-spin" />
                  </div>
                  <div className={`rounded-3xl border p-4 shadow-xs text-xs sm:text-sm ${
                    isDark ? 'border-stone-800 bg-stone-900 text-stone-300' : 'border-stone-200 bg-white text-stone-700'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                      <span className="font-serif-heading font-bold text-amber-500">Gemini is reflecting...</span>
                    </div>
                    <p className="mt-1 text-xs text-stone-400">Synthesizing mindful perspective and insights</p>
                  </div>
                </div>
              )}

              {/* Cognitive Synthesis Box (if generated) */}
              {summary && (
                <div className={`rounded-3xl border p-5 sm:p-6 shadow-md transition space-y-4 ${
                  isDark
                    ? 'border-indigo-900/60 bg-gradient-to-br from-indigo-950/40 via-stone-900 to-purple-950/30'
                    : 'border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/50'
                }`}>
                  <div className="flex items-center justify-between border-b border-indigo-200/50 dark:border-indigo-800/50 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
                        <Brain className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-serif-heading font-bold">Cognitive Breakthrough Synthesis</h3>
                        <p className="text-[11px] text-stone-400">Multi-layer analysis by Gemini</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`rounded-lg px-2 py-0.5 text-xs font-bold border ${MOOD_AURA_META[moodAura].badgeDark}`}>
                        {MOOD_AURA_META[moodAura].icon} {MOOD_AURA_META[moodAura].label} ({moodScore}/10)
                      </span>
                    </div>
                  </div>

                  {/* Summary Text */}
                  <p className={`text-xs sm:text-sm leading-relaxed ${isDark ? 'text-stone-200' : 'text-stone-800'}`}>
                    {summary}
                  </p>

                  {/* Breakthrough Insights */}
                  {keyTakeaways.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 block">
                        Core Takeaways
                      </span>
                      <div className="space-y-1">
                        {keyTakeaways.map((takeaway, idx) => (
                          <div key={idx} className={`flex items-start gap-2 text-xs leading-relaxed ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                            <span className="text-amber-500 font-bold">•</span>
                            <span>{takeaway}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Forward Reflection Prompt */}
                  {followUpSuggestion && (
                    <div className={`rounded-2xl border p-3 text-xs ${
                      isDark ? 'border-amber-900/60 bg-amber-950/30 text-amber-200' : 'border-amber-200 bg-amber-50/70 text-amber-900'
                    }`}>
                      <span className="font-bold block mb-0.5">Compass for Tomorrow:</span>
                      <p className="italic">"{followUpSuggestion}"</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* View Mode: Full Journal Canvas (For writing or reading long-form) */}
          {viewMode === 'canvas' && (
            <div className={`rounded-3xl border p-6 sm:p-8 shadow-xs space-y-6 ${
              isDark ? 'border-stone-800 bg-stone-900' : 'border-stone-200 bg-white'
            }`}>
              <div className="border-b pb-4 border-stone-200 dark:border-stone-800 flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-serif-heading font-bold">{title || 'Personal Journal Canvas'}</h1>
                  <p className="text-xs text-stone-400 mt-1">
                    {activeInteraction?.entryDate || new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <span className={`rounded-xl px-3 py-1 text-xs font-bold border ${MOOD_AURA_META[moodAura].badgeDark}`}>
                  {MOOD_AURA_META[moodAura].icon} {MOOD_AURA_META[moodAura].label}
                </span>
              </div>

              {/* Full Text */}
              <div className="prose prose-base dark:prose-invert max-w-none font-serif leading-relaxed">
                {turns.map((turn, i) => (
                  <div key={i} className="mb-6">
                    <h4 className="text-xs font-sans font-bold uppercase tracking-wider text-amber-500 mb-1">
                      {turn.role === 'user' ? 'Reflection' : 'Gemini Introspection'}
                    </h4>
                    <Markdown>{turn.text}</Markdown>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} className="h-2" />
        </div>
      </div>

      {/* Floating Centered Gemini Input Bar (Max-w-3xl, centered, seamless) */}
      <footer className="sticky bottom-0 z-30 px-4 sm:px-6 pb-4 pt-1 bg-gradient-to-t from-stone-950 via-stone-950/90 to-transparent dark:from-stone-950 dark:via-stone-950/90">
        <div className="mx-auto max-w-3xl w-full flex flex-col space-y-2">

          {/* Top Options Pill Row (Persona Lens + Mood Aura + Soundscape Status) */}
          <div className="flex items-center justify-between gap-2 px-1 text-xs">
            {/* Persona Switcher Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowPersonaMenu(!showPersonaMenu)}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-medium transition cursor-pointer ${
                  PERSONA_CONFIG[selectedPersona].badge
                } ${isDark ? 'bg-stone-900' : 'bg-white'}`}
                title="Change Gemini's cognitive persona lens"
              >
                <span>{PERSONA_CONFIG[selectedPersona].icon}</span>
                <span className="font-semibold">{PERSONA_CONFIG[selectedPersona].name}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {showPersonaMenu && (
                <div
                  className={`absolute bottom-full left-0 mb-2 w-72 rounded-2xl border p-2 shadow-2xl z-50 transition ${
                    isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2 py-1 block">
                    Choose Cognitive Persona
                  </span>
                  <div className="space-y-1 text-xs">
                    {(Object.keys(PERSONA_CONFIG) as CognitivePersona[]).map((pKey) => {
                      const p = PERSONA_CONFIG[pKey];
                      const isSelected = selectedPersona === pKey;
                      return (
                        <button
                          key={pKey}
                          onClick={() => {
                            setSelectedPersona(pKey);
                            setShowPersonaMenu(false);
                          }}
                          className={`flex w-full items-start gap-2.5 rounded-xl p-2 text-left transition cursor-pointer ${
                            isSelected
                              ? isDark
                                ? 'bg-amber-950/60 text-amber-300 font-semibold'
                                : 'bg-amber-50 text-amber-900 font-semibold'
                              : isDark
                              ? 'hover:bg-stone-800 text-stone-300'
                              : 'hover:bg-stone-100 text-stone-700'
                          }`}
                        >
                          <span className="text-base mt-0.5">{p.icon}</span>
                          <div>
                            <p className="font-bold font-serif-heading">{p.name}</p>
                            <p className="text-[11px] text-stone-400 line-clamp-1">{p.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Mood Aura Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowMoodMenu(!showMoodMenu)}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-medium transition cursor-pointer ${
                  isDark
                    ? `${MOOD_AURA_META[moodAura].badgeDark} bg-stone-900`
                    : `${MOOD_AURA_META[moodAura].badgeLight} bg-white`
                }`}
                title="Change emotional aura"
              >
                <span>{MOOD_AURA_META[moodAura].icon}</span>
                <span>{MOOD_AURA_META[moodAura].label}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {showMoodMenu && (
                <div
                  className={`absolute bottom-full right-0 mb-2 w-56 rounded-2xl border p-2 shadow-2xl z-50 transition ${
                    isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2 py-1 block">
                    Select Mood Aura
                  </span>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    {(Object.keys(MOOD_AURA_META) as MoodAura[]).map((mKey) => {
                      const m = MOOD_AURA_META[mKey];
                      return (
                        <button
                          key={mKey}
                          onClick={() => {
                            setMoodAura(mKey);
                            setShowMoodMenu(false);
                            saveToFirestore(turns, summary, keyTakeaways, mKey, moodScore, title, followUpSuggestion);
                          }}
                          className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition cursor-pointer ${
                            moodAura === mKey
                              ? isDark
                                ? 'bg-stone-800 text-amber-300 font-bold'
                                : 'bg-amber-100 text-amber-900 font-bold'
                              : isDark
                              ? 'hover:bg-stone-800 text-stone-300'
                              : 'hover:bg-stone-100 text-stone-700'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span>{m.icon}</span>
                            <span>{m.label}</span>
                          </span>
                          {moodAura === mKey && <Check className="h-3 w-3 text-amber-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Floating Pill Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className={`relative flex flex-col rounded-3xl border shadow-xl transition-all ${
              isDark
                ? 'bg-stone-900/95 border-stone-800 focus-within:border-amber-500/60 focus-within:ring-1 focus-within:ring-amber-500/40'
                : 'bg-white/95 border-stone-300/80 focus-within:border-amber-600 focus-within:ring-1 focus-within:ring-amber-500/30'
            }`}
          >
            {/* Live Dictation Recording Banner */}
            {isRecording && (
              <div className="flex items-center justify-between bg-rose-500/15 border-b border-rose-500/30 px-4 py-1.5 rounded-t-3xl text-xs text-rose-400">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                  <span className="font-semibold">Listening to your voice reflection...</span>
                </div>
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className="text-xs underline font-bold cursor-pointer hover:text-rose-300"
                >
                  Done
                </button>
              </div>
            )}

            {/* Input Textarea */}
            <div className="p-3 sm:p-4 pb-2">
              <textarea
                id="gemini-chat-input"
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                rows={1}
                placeholder={`Reflect with Gemini (${PERSONA_CONFIG[selectedPersona].name})...`}
                className={`w-full resize-none bg-transparent text-xs sm:text-sm focus:outline-none max-h-48 leading-relaxed ${
                  isDark ? 'text-stone-100 placeholder:text-stone-500' : 'text-stone-900 placeholder:text-stone-400'
                }`}
              />
            </div>

            {/* Input Action Controls (Voice Mic + Focus Sound + Send) */}
            <div className="flex items-center justify-between px-3 pb-2.5 pt-1 text-xs">
              <div className="flex items-center gap-1">
                {/* Voice Dictation Button */}
                <button
                  type="button"
                  id="voice-dictation-btn"
                  onClick={toggleVoiceRecording}
                  className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-medium transition cursor-pointer ${
                    isRecording
                      ? 'bg-rose-500 text-white shadow-md animate-pulse'
                      : isDark
                      ? 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'
                      : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                  }`}
                  title={isRecording ? 'Stop Voice Recording' : 'Start Voice Dictation'}
                >
                  {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  <span className="hidden sm:inline">{isRecording ? 'Recording' : 'Voice'}</span>
                </button>

                {/* Quick Inquire Starters */}
                <button
                  type="button"
                  onClick={() => handleSendMessage('Give me a mindful reflection question based on what I have written so far.')}
                  className={`hidden sm:flex items-center gap-1 rounded-xl px-2.5 py-1.5 transition cursor-pointer ${
                    isDark ? 'text-stone-400 hover:bg-stone-800 hover:text-stone-200' : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                  }`}
                  title="Ask Gemini for a follow-up reflection prompt"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>Prompt Me</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className={`text-[10px] ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
                  {inputText.split(/\s+/).filter(Boolean).length} words
                </span>

                {/* Send Button with Gemini Gradient */}
                <button
                  type="submit"
                  id="send-reflection-btn"
                  disabled={!inputText.trim() || isAiStreaming}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-md transition hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 cursor-pointer"
                  title="Send reflection to Gemini"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </form>

        </div>
      </footer>

      {/* In-App Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title={title || activeInteraction?.title || 'Current Reflection'}
        theme={theme}
        isDeleting={isDeleting}
      />
    </div>
  );
};
