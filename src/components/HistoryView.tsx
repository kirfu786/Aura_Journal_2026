import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { JournalInteraction, MoodAura, CognitiveDigest } from '../types';
import { deleteUserInteraction, togglePinInteraction } from '../firebase';
import Markdown from 'react-markdown';
import {
  Search,
  Calendar,
  Trash2,
  Download,
  MessageSquare,
  Sparkles,
  AlertCircle,
  FileText,
  ChevronRight,
  BookOpen,
  CheckCircle2,
  Pin,
  BrainCircuit,
} from 'lucide-react';

interface HistoryViewProps {
  user: User;
  interactions: JournalInteraction[];
  onSelectInteraction: (interaction: JournalInteraction) => void;
  onNewEntry: () => void;
}

const MOOD_AURA_LABELS: Record<MoodAura, { label: string; badge: string }> = {
  clarity: { label: 'Clarity', badge: 'bg-amber-100 text-amber-900 border-amber-300' },
  gratitude: { label: 'Gratitude', badge: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  determination: { label: 'Determination', badge: 'bg-blue-100 text-blue-900 border-blue-300' },
  peace: { label: 'Peace', badge: 'bg-teal-100 text-teal-900 border-teal-300' },
  curiosity: { label: 'Curiosity', badge: 'bg-purple-100 text-purple-900 border-purple-300' },
  vulnerability: { label: 'Vulnerability', badge: 'bg-rose-100 text-rose-900 border-rose-300' },
  overwhelm: { label: 'Overwhelm', badge: 'bg-stone-200 text-stone-900 border-stone-400' },
};

export const HistoryView: React.FC<HistoryViewProps> = ({
  user,
  interactions,
  onSelectInteraction,
  onNewEntry,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>('All');
  const [activeModalEntry, setActiveModalEntry] = useState<JournalInteraction | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Cognitive Digest state
  const [digest, setDigest] = useState<CognitiveDigest | null>(null);
  const [isGeneratingDigest, setIsGeneratingDigest] = useState<boolean>(false);
  const [showDigestModal, setShowDigestModal] = useState<boolean>(false);

  // Filter interactions
  const filtered = interactions.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;

    const matchesMood =
      selectedMoodFilter === 'All' || item.moodAura === selectedMoodFilter;

    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesCategory && matchesMood;

    const matchesTitle = item.title?.toLowerCase().includes(query);
    const matchesPrompt = item.prompt?.toLowerCase().includes(query);
    const matchesResponse = item.response?.toLowerCase().includes(query);
    const matchesSummary = item.summary?.toLowerCase().includes(query);
    const matchesTags = item.tags?.some((t) => t.toLowerCase().includes(query));

    return (
      matchesCategory &&
      matchesMood &&
      (matchesTitle || matchesPrompt || matchesResponse || matchesSummary || matchesTags)
    );
  });

  const pinnedEntries = filtered.filter((i) => i.pinned);
  const unpinnedEntries = filtered.filter((i) => !i.pinned);

  const handleDelete = async (interactionId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm('Are you sure you want to permanently delete this reflection from your isolated vault?')) {
      return;
    }

    try {
      setIsDeletingId(interactionId);
      setDeleteError(null);
      await deleteUserInteraction(user.uid, interactionId);
      if (activeModalEntry?.id === interactionId) {
        setActiveModalEntry(null);
      }
    } catch (err: any) {
      console.error('Delete error:', err);
      setDeleteError(err?.message || 'Failed to delete interaction.');
    } finally {
      setIsDeletingId(null);
    }
  };

  const handleTogglePin = async (interaction: JournalInteraction, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await togglePinInteraction(user.uid, interaction.id, Boolean(interaction.pinned));
    } catch (err) {
      console.error('Failed to toggle pin:', err);
    }
  };

  const exportAsMarkdown = (item: JournalInteraction, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let content = `# ${item.title || 'Journal Reflection'}\n\n`;
    content += `**Date**: ${new Date(item.createdAt).toLocaleString()}\n`;
    content += `**Category**: ${item.category}\n`;
    if (item.persona) content += `**Cognitive Lens**: ${item.persona}\n`;
    if (item.moodAura) content += `**Mood Aura**: ${item.moodAura}\n`;
    if (item.tags && item.tags.length > 0) {
      content += `**Tags**: ${item.tags.join(', ')}\n`;
    }
    if (item.summary) {
      content += `\n## Session Synthesis\n${item.summary}\n`;
    }
    if (item.keyTakeaways && item.keyTakeaways.length > 0) {
      content += `\n## Key Takeaways\n`;
      item.keyTakeaways.forEach((t) => {
        content += `- ${t}\n`;
      });
    }
    if (item.followUpSuggestion) {
      content += `\n## Tomorrow's Question\n> ${item.followUpSuggestion}\n`;
    }
    content += `\n## Conversation & Reflection Turns\n\n`;
    if (item.turns && item.turns.length > 0) {
      item.turns.forEach((t) => {
        content += `### ${t.role === 'user' ? 'User' : 'Gemini'}\n${t.text}\n\n`;
      });
    } else {
      content += `### User\n${item.prompt}\n\n### Gemini\n${item.response}\n\n`;
    }

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(item.title || 'reflection').toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateCognitiveDigest = async () => {
    if (interactions.length === 0 || isGeneratingDigest) return;
    setIsGeneratingDigest(true);
    setShowDigestModal(true);

    try {
      const res = await fetch('/api/cognitive-digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries: interactions.slice(0, 10) }),
      });

      if (!res.ok) {
        throw new Error('Failed to generate cognitive digest.');
      }

      const resData = await res.json();
      setDigest(resData.data);
    } catch (err: any) {
      console.error('Digest error:', err);
    } finally {
      setIsGeneratingDigest(false);
    }
  };

  const categories = ['All', 'Reflection', 'Brainstorm', 'Strategy', 'Gratitude', 'Personal Growth', 'Wellness'];
  const moods = ['All', 'clarity', 'gratitude', 'determination', 'peace', 'curiosity', 'vulnerability', 'overwhelm'];

  const renderCard = (item: JournalInteraction) => {
    const moodMeta = item.moodAura ? MOOD_AURA_LABELS[item.moodAura] : null;

    return (
      <div
        key={item.id}
        onClick={() => setActiveModalEntry(item)}
        className="group relative flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-amber-400 hover:shadow-md cursor-pointer"
      >
        <div>
          {/* Category, Mood Aura & Pin */}
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="rounded-lg bg-stone-100 px-2 py-0.5 font-medium text-stone-700 text-[11px]">
                {item.category || 'Reflection'}
              </span>
              {moodMeta && (
                <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold border ${moodMeta.badge}`}>
                  {moodMeta.label}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={(e) => handleTogglePin(item, e)}
                className={`p-1 rounded transition ${item.pinned ? 'text-amber-600' : 'text-stone-300 hover:text-stone-600'}`}
                title={item.pinned ? 'Unpin' : 'Pin'}
              >
                <Pin className="h-3.5 w-3.5" />
              </button>
              <div className="flex items-center gap-1 text-[11px] text-stone-400">
                <Calendar className="h-3 w-3" />
                <span>{new Date(item.updatedAt || item.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-base font-serif-heading font-bold text-stone-900 line-clamp-1 group-hover:text-amber-900">
            {item.title || 'Untitled Entry'}
          </h3>

          {/* Summary / Prompt Snippet */}
          <p className="mt-2 text-xs text-stone-600 line-clamp-3 leading-relaxed">
            {item.summary || item.prompt}
          </p>
        </div>

        {/* Footer Stats & Controls */}
        <div className="mt-5 border-t border-stone-100 pt-3 flex items-center justify-between text-xs text-stone-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[11px]">
              <MessageSquare className="h-3.5 w-3.5 text-stone-400" />
              {item.turns?.length || 2} turns
            </span>
            {item.persona && (
              <span className="text-[10px] uppercase font-mono tracking-wider text-amber-800">
                {item.persona}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={(e) => exportAsMarkdown(item, e)}
              title="Download Markdown"
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={(e) => handleDelete(item.id, e)}
              title="Delete Entry"
              disabled={isDeletingId === item.id}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-6xl py-8 px-4 sm:px-6 lg:px-8">
      {/* Header & Title */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif-heading font-bold tracking-tight text-stone-900">
            Vault History & Reflections
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-600">
            Isolated securely in Firestore: <code className="text-xs bg-stone-100 px-1 py-0.5 rounded font-mono">/users/{user.uid.slice(0, 8)}.../interactions</code>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {interactions.length > 0 && (
            <button
              onClick={handleGenerateCognitiveDigest}
              className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 shadow-xs hover:bg-amber-100 transition cursor-pointer"
              title="Synthesize weekly cognitive trajectory"
            >
              <BrainCircuit className="h-4 w-4 text-amber-700" />
              <span>Weekly Mind Digest</span>
            </button>
          )}

          <button
            id="history-new-entry-btn"
            onClick={onNewEntry}
            className="flex items-center gap-2 rounded-2xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-stone-800 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>New Journal Entry</span>
          </button>
        </div>
      </div>

      {deleteError && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{deleteError}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              id="history-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search past thoughts, keywords, takeaways, or tags..."
              className="w-full rounded-2xl border border-stone-300 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900 shadow-xs"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Mood Aura Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-stone-400 font-medium flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
            Mood:
          </span>
          {moods.map((m) => (
            <button
              key={m}
              onClick={() => setSelectedMoodFilter(m)}
              className={`rounded-lg px-2.5 py-1 text-xs capitalize transition cursor-pointer ${
                selectedMoodFilter === m
                  ? 'bg-amber-900 text-amber-50 font-semibold'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Past Entries */}
      <div className="mt-8">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white/50 p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-amber-50 text-amber-800 mb-3">
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="text-base font-serif-heading font-bold text-stone-900">
              {interactions.length === 0 ? 'Your Vault is Currently Empty' : 'No matching entries found'}
            </h3>
            <p className="mt-1 text-xs text-stone-500 max-w-md mx-auto">
              {interactions.length === 0
                ? 'Create your first conversational entry with Gemini to start recording your thoughts.'
                : 'Try adjusting your search query, category, or emotional mood filters.'}
            </p>
            {interactions.length === 0 && (
              <button
                onClick={onNewEntry}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-stone-800 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                <span>Start First Journal Entry</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Pinned Entries Spotlight */}
            {pinnedEntries.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 mb-4">
                  <Pin className="h-4 w-4 text-amber-700" />
                  <span>Pinned Breakthroughs ({pinnedEntries.length})</span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {pinnedEntries.map((item) => renderCard(item))}
                </div>
              </div>
            )}

            {/* Standard Entries Grid */}
            <div>
              {pinnedEntries.length > 0 && (
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400 mb-4">
                  <span>Recent Reflections ({unpinnedEntries.length})</span>
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {unpinnedEntries.map((item) => renderCard(item))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Entry Modal Detail Viewer */}
      {activeModalEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
          <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 bg-stone-50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-stone-200/80 px-2 py-0.5 text-xs font-semibold text-stone-700">
                    {activeModalEntry.category}
                  </span>
                  {activeModalEntry.moodAura && (
                    <span className="rounded-md bg-amber-100 border border-amber-300 px-2 py-0.5 text-xs font-bold text-amber-900">
                      Mood: {activeModalEntry.moodAura}
                    </span>
                  )}
                </div>
                <h2 className="mt-1 text-lg font-serif-heading font-bold text-stone-900">
                  {activeModalEntry.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveModalEntry(null)}
                className="rounded-xl p-2 text-stone-400 hover:bg-stone-200 hover:text-stone-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Summary Box */}
              {activeModalEntry.summary && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                  <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    Session Synthesis
                  </h4>
                  <p className="text-xs text-stone-700 italic leading-relaxed">
                    "{activeModalEntry.summary}"
                  </p>
                </div>
              )}

              {/* Key Takeaways */}
              {activeModalEntry.keyTakeaways && activeModalEntry.keyTakeaways.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-stone-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Key Realizations & Action Items
                  </h4>
                  <ul className="space-y-1 text-xs text-stone-600">
                    {activeModalEntry.keyTakeaways.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-800 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tomorrow's question */}
              {activeModalEntry.followUpSuggestion && (
                <div className="rounded-2xl bg-stone-100 p-3.5 border border-stone-200 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                    Tomorrow's Inquiry
                  </span>
                  <p className="text-stone-700 italic">"{activeModalEntry.followUpSuggestion}"</p>
                </div>
              )}

              {/* Full Multi-Turn Dialogue Stream */}
              <div>
                <h4 className="text-xs font-semibold text-stone-900 uppercase tracking-wider mb-3">
                  Conversational Dialogue History
                </h4>
                <div className="space-y-4">
                  {activeModalEntry.turns && activeModalEntry.turns.length > 0 ? (
                    activeModalEntry.turns.map((turn, i) => (
                      <div
                        key={turn.id || i}
                        className={`rounded-2xl p-4 text-xs leading-relaxed ${
                          turn.role === 'user'
                            ? 'bg-stone-900 text-white ml-8'
                            : 'bg-stone-50 border border-stone-200 text-stone-800 mr-8'
                        }`}
                      >
                        <div className="mb-1 font-semibold uppercase tracking-wider opacity-70 text-[10px]">
                          {turn.role === 'user' ? 'User' : 'Gemini'}
                        </div>
                        {turn.role === 'user' ? (
                          <p className="whitespace-pre-wrap">{turn.text}</p>
                        ) : (
                          <div className="prose prose-stone prose-xs max-w-none">
                            <Markdown>{turn.text}</Markdown>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="rounded-2xl bg-stone-900 p-4 text-xs text-white ml-8">
                        <p>{activeModalEntry.prompt}</p>
                      </div>
                      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 text-xs text-stone-800 mr-8">
                        <div className="prose prose-stone prose-xs max-w-none">
                          <Markdown>{activeModalEntry.response}</Markdown>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50 px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => exportAsMarkdown(activeModalEntry, e)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs hover:bg-stone-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .md</span>
                </button>
                <button
                  onClick={() => handleDelete(activeModalEntry.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              <button
                id="resume-conversation-btn"
                onClick={() => {
                  onSelectInteraction(activeModalEntry);
                  setActiveModalEntry(null);
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-stone-800 cursor-pointer"
              >
                <span>Continue Conversation in Editor</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Weekly Mind Digest Modal */}
      {showDigestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
          <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 bg-amber-50/50">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-amber-800" />
                <div>
                  <h3 className="text-base font-serif-heading font-bold text-stone-900">
                    Weekly Cognitive & Emotional Digest
                  </h3>
                  <p className="text-xs text-stone-500">Cross-reflection synthesis generated by Gemini</p>
                </div>
              </div>
              <button
                onClick={() => setShowDigestModal(false)}
                className="rounded-xl p-2 text-stone-400 hover:bg-stone-200"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs">
              {isGeneratingDigest ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-700 border-t-transparent" />
                  <p className="text-sm font-semibold text-stone-700">Synthesizing cognitive patterns across your vault...</p>
                </div>
              ) : digest ? (
                <>
                  <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                      Dominant Psychological Themes
                    </span>
                    <p className="text-stone-800 text-sm leading-relaxed">{digest.overallTheme}</p>
                  </div>

                  <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                      Emotional Trajectory & Shifting Moods
                    </span>
                    <p className="text-stone-800 text-sm leading-relaxed">{digest.emotionalTrajectory}</p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-2">
                      Key Recurring Breakthroughs
                    </span>
                    <ul className="space-y-2">
                      {digest.breakthroughInsights.map((insight, idx) => (
                        <li key={idx} className="flex items-start gap-2 rounded-xl bg-stone-100 p-2.5 text-stone-700">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-stone-900 text-stone-100 p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block mb-1">
                      Recommended Focus For Next Week
                    </span>
                    <p className="text-xs text-stone-300 leading-relaxed">{digest.recommendedFocus}</p>
                  </div>
                </>
              ) : (
                <p className="text-stone-500">Failed to load digest. Please try again.</p>
              )}
            </div>

            <div className="border-t border-stone-200 px-6 py-4 bg-stone-50 text-right">
              <button
                onClick={() => setShowDigestModal(false)}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-stone-800"
              >
                Close Digest
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
