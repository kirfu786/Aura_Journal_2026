import React, { useState, useMemo } from 'react';
import { UserProfile, JournalInteraction, MoodAura } from '../types';
import {
  Plus,
  Search,
  Calendar as CalendarIcon,
  Star,
  Sparkles,
  Flame,
  ShieldCheck,
  LogOut,
  Trash2,
  Feather,
  X,
  Sun,
  Moon
} from 'lucide-react';

interface SidebarProps {
  user: UserProfile;
  interactions: JournalInteraction[];
  activeInteractionId: string | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectInteraction: (interaction: JournalInteraction) => void;
  onNewEntry: () => void;
  onDeleteInteraction: (item: JournalInteraction, e: React.MouseEvent) => void;
  onTogglePin: (id: string, e: React.MouseEvent) => void;
  onOpenCalendar: () => void;
  onOpenDigest: () => void;
  onOpenSecurity: () => void;
  onSignOut: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isOpenDesktop?: boolean;
}

export const MOOD_AURA_META: Record<
  MoodAura,
  { label: string; lightBg: string; lightText: string; lightBorder: string; darkBg: string; darkText: string; darkBorder: string; dotColor: string }
> = {
  clarity: {
    label: 'Clarity',
    lightBg: 'bg-teal-50',
    lightText: 'text-teal-900',
    lightBorder: 'border-teal-200',
    darkBg: 'bg-teal-950/70',
    darkText: 'text-teal-300',
    darkBorder: 'border-teal-800',
    dotColor: 'bg-teal-400',
  },
  gratitude: {
    label: 'Gratitude',
    lightBg: 'bg-amber-50',
    lightText: 'text-amber-900',
    lightBorder: 'border-amber-200',
    darkBg: 'bg-amber-950/70',
    darkText: 'text-amber-300',
    darkBorder: 'border-amber-800',
    dotColor: 'bg-amber-400',
  },
  determination: {
    label: 'Determination',
    lightBg: 'bg-orange-50',
    lightText: 'text-orange-900',
    lightBorder: 'border-orange-200',
    darkBg: 'bg-orange-950/70',
    darkText: 'text-orange-300',
    darkBorder: 'border-orange-800',
    dotColor: 'bg-orange-400',
  },
  peace: {
    label: 'Inner Peace',
    lightBg: 'bg-sky-50',
    lightText: 'text-sky-900',
    lightBorder: 'border-sky-200',
    darkBg: 'bg-sky-950/70',
    darkText: 'text-sky-300',
    darkBorder: 'border-sky-800',
    dotColor: 'bg-sky-400',
  },
  curiosity: {
    label: 'Curiosity',
    lightBg: 'bg-violet-50',
    lightText: 'text-violet-900',
    lightBorder: 'border-violet-200',
    darkBg: 'bg-violet-950/70',
    darkText: 'text-violet-300',
    darkBorder: 'border-violet-800',
    dotColor: 'bg-violet-400',
  },
  vulnerability: {
    label: 'Vulnerability',
    lightBg: 'bg-rose-50',
    lightText: 'text-rose-900',
    lightBorder: 'border-rose-200',
    darkBg: 'bg-rose-950/70',
    darkText: 'text-rose-300',
    darkBorder: 'border-rose-800',
    dotColor: 'bg-rose-400',
  },
  overwhelm: {
    label: 'Release',
    lightBg: 'bg-indigo-50',
    lightText: 'text-indigo-900',
    lightBorder: 'border-indigo-200',
    darkBg: 'bg-indigo-950/70',
    darkText: 'text-indigo-300',
    darkBorder: 'border-indigo-800',
    dotColor: 'bg-indigo-400',
  },
};

export const Sidebar: React.FC<SidebarProps> = ({
  user,
  interactions,
  activeInteractionId,
  theme,
  onToggleTheme,
  onSelectInteraction,
  onNewEntry,
  onDeleteInteraction,
  onTogglePin,
  onOpenCalendar,
  onOpenDigest,
  onOpenSecurity,
  onSignOut,
  isOpenMobile,
  onCloseMobile,
  isOpenDesktop = true,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>('all');
  const [viewFilter, setViewFilter] = useState<'all' | 'pinned'>('all');

  const isDark = theme === 'dark';

  // Filtered interactions
  const filteredInteractions = useMemo(() => {
    return interactions.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        (item.bodyMarkdown && item.bodyMarkdown.toLowerCase().includes(q)) ||
        (item.summary && item.summary.toLowerCase().includes(q)) ||
        item.tags.some((t) => t.toLowerCase().includes(q));

      const matchesMood = selectedMoodFilter === 'all' || item.moodAura === selectedMoodFilter;
      const matchesPinned = viewFilter === 'all' || (viewFilter === 'pinned' && item.pinned);

      return matchesSearch && matchesMood && matchesPinned;
    });
  }, [interactions, searchQuery, selectedMoodFilter, viewFilter]);

  // Group by Date sections (Today, Yesterday, Earlier This Month, Archive)
  const groupedInteractions = useMemo(() => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    const groups: { title: string; items: JournalInteraction[] }[] = [
      { title: 'Today', items: [] },
      { title: 'Yesterday', items: [] },
      { title: 'Earlier This Month', items: [] },
      { title: 'Archive', items: [] },
    ];

    filteredInteractions.forEach((item) => {
      const d = new Date(item.createdAt);
      const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

      if (dateKey === todayStr) {
        groups[0].items.push(item);
      } else if (dateKey === yesterdayStr) {
        groups[1].items.push(item);
      } else if (d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()) {
        groups[2].items.push(item);
      } else {
        groups[3].items.push(item);
      }
    });

    return groups.filter((g) => g.items.length > 0);
  }, [filteredInteractions]);

  // Writing Streak Calculation
  const streak = useMemo(() => {
    const dates = new Set(
      interactions.map((i) => {
        const d = new Date(i.createdAt);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      })
    );

    let count = 0;
    let checkDate = new Date();
    while (true) {
      const key = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
      if (dates.has(key)) {
        count++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        if (count === 0) {
          checkDate.setDate(checkDate.getDate() - 1);
          const yKey = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
          if (dates.has(yKey)) {
            count++;
            checkDate.setDate(checkDate.getDate() - 1);
            continue;
          }
        }
        break;
      }
    }
    return count;
  }, [interactions]);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-stone-950/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col border-r transition-all duration-300 ease-in-out lg:static ${
          isOpenDesktop ? 'lg:w-80 lg:translate-x-0' : 'lg:w-0 lg:-translate-x-full lg:border-none lg:overflow-hidden'
        } ${
          isDark
            ? 'bg-stone-900/95 border-stone-800 text-stone-100'
            : 'bg-stone-50/95 border-stone-200 text-stone-900'
        } ${isOpenMobile ? 'w-80 translate-x-0 shadow-2xl' : 'w-80 -translate-x-full'}`}
      >
        {/* Top App Branding */}
        <div className={`flex items-center justify-between border-b px-5 py-4 ${
          isDark ? 'border-stone-800' : 'border-stone-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-xs">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-serif-heading font-bold tracking-tight leading-tight">
                Aura Journal
              </h1>
              <p className={`text-[11px] font-sans tracking-wide ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                Mindful Reflections
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              className={`rounded-lg p-1.5 transition cursor-pointer ${
                isDark
                  ? 'text-amber-300 hover:bg-stone-800'
                  : 'text-stone-500 hover:bg-stone-200'
              }`}
              title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Security Modal */}
            <button
              onClick={onOpenSecurity}
              className={`rounded-lg p-1.5 transition cursor-pointer ${
                isDark ? 'text-stone-400 hover:bg-stone-800 hover:text-stone-200' : 'text-stone-400 hover:bg-stone-200 hover:text-stone-700'
              }`}
              title="Security & Privacy Hub"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            </button>

            {/* Mobile close */}
            <button
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-200 hover:text-stone-700 lg:hidden cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Primary Action Button: New Entry */}
        <div className="p-4 pb-2">
          <button
            id="sidebar-new-entry-btn"
            onClick={() => {
              onNewEntry();
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xs transition active:scale-[0.99] cursor-pointer ${
              isDark
                ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 text-white hover:opacity-95'
                : 'bg-stone-900 text-white hover:bg-stone-800'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>New Reflection</span>
          </button>
        </div>

        {/* Quick Views Navigation */}
        <div className="px-4 py-2 space-y-1 text-xs">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={onOpenCalendar}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 transition cursor-pointer ${
                isDark
                  ? 'border-stone-800 bg-stone-800/80 text-stone-200 hover:border-amber-500/60 hover:bg-stone-800'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:bg-amber-50/50'
              }`}
              title="View Calendar & Consistency Streak"
            >
              <span className="flex items-center gap-1.5 font-medium">
                <CalendarIcon className="h-3.5 w-3.5 text-amber-500" />
                Calendar
              </span>
              {streak > 0 && (
                <span className="flex items-center gap-0.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                  <Flame className="h-3 w-3 text-amber-500" />
                  {streak}d
                </span>
              )}
            </button>

            <button
              onClick={onOpenDigest}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 transition cursor-pointer ${
                isDark
                  ? 'border-stone-800 bg-stone-800/80 text-stone-200 hover:border-indigo-500/60 hover:bg-stone-800'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-indigo-400 hover:bg-indigo-50/50'
              }`}
              title="Generate Mind Digest"
            >
              <span className="flex items-center gap-1.5 font-medium">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                Mind Digest
              </span>
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                isDark ? 'bg-stone-700 text-stone-300' : 'bg-stone-100 text-stone-600'
              }`}>
                AI
              </span>
            </button>
          </div>

          <div className="flex gap-1.5 pt-1">
            <button
              onClick={() => setViewFilter('all')}
              className={`flex-1 rounded-xl px-2.5 py-1.5 font-medium transition cursor-pointer text-center ${
                viewFilter === 'all'
                  ? isDark
                    ? 'bg-stone-800 text-white font-semibold'
                    : 'bg-stone-200/80 text-stone-900 font-semibold'
                  : isDark
                  ? 'text-stone-400 hover:bg-stone-800/50'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              All ({interactions.length})
            </button>
            <button
              onClick={() => setViewFilter('pinned')}
              className={`flex-1 rounded-xl px-2.5 py-1.5 font-medium transition cursor-pointer flex items-center justify-center gap-1 ${
                viewFilter === 'pinned'
                  ? isDark
                    ? 'bg-amber-950/60 text-amber-300 border border-amber-800 font-semibold'
                    : 'bg-amber-100 text-amber-900 font-semibold'
                  : isDark
                  ? 'text-stone-400 hover:bg-stone-800/50'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
              Starred ({interactions.filter((i) => i.pinned).length})
            </button>
          </div>
        </div>

        {/* Search & Mood Filter Bar */}
        <div className={`px-4 py-2 space-y-2 border-t ${
          isDark ? 'border-stone-800' : 'border-stone-200/70'
        }`}>
          <div className="relative">
            <Search className={`absolute left-3 top-2.5 h-3.5 w-3.5 ${isDark ? 'text-stone-500' : 'text-stone-400'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories, insights..."
              className={`w-full rounded-xl border pl-8 pr-7 py-1.5 text-xs focus:outline-none transition ${
                isDark
                  ? 'border-stone-800 bg-stone-800/80 text-stone-100 placeholder:text-stone-500 focus:border-amber-400'
                  : 'border-stone-200 bg-white text-stone-800 placeholder:text-stone-400 focus:border-amber-600'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-xs text-stone-400 hover:text-stone-200"
              >
                ✕
              </button>
            )}
          </div>

          {/* Horizontal Colorful Mood Auras Filter Chips */}
          <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar text-[11px]">
            <button
              onClick={() => setSelectedMoodFilter('all')}
              className={`shrink-0 rounded-lg px-2.5 py-0.5 font-medium transition cursor-pointer ${
                selectedMoodFilter === 'all'
                  ? isDark
                    ? 'bg-stone-100 text-stone-900 font-bold'
                    : 'bg-stone-900 text-white font-bold'
                  : isDark
                  ? 'bg-stone-800 text-stone-400 hover:bg-stone-700'
                  : 'bg-stone-200/60 text-stone-600 hover:bg-stone-200'
              }`}
            >
              All Auras
            </button>
            {(Object.keys(MOOD_AURA_META) as MoodAura[]).map((moodKey) => {
              const meta = MOOD_AURA_META[moodKey];
              const isSelected = selectedMoodFilter === moodKey;
              return (
                <button
                  key={moodKey}
                  onClick={() => setSelectedMoodFilter(isSelected ? 'all' : moodKey)}
                  className={`shrink-0 flex items-center gap-1 rounded-lg px-2 py-0.5 font-medium border transition cursor-pointer ${
                    isDark
                      ? isSelected
                        ? `${meta.darkBg} ${meta.darkText} ${meta.darkBorder} font-bold ring-1 ring-amber-400`
                        : 'bg-stone-800/80 border-stone-700/80 text-stone-300 hover:bg-stone-800'
                      : isSelected
                      ? `${meta.lightBg} ${meta.lightText} ${meta.lightBorder} font-bold ring-1 ring-amber-400`
                      : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Entries Stream List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          {filteredInteractions.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs">
              <Feather className={`mx-auto h-6 w-6 mb-2 ${isDark ? 'text-stone-700' : 'text-stone-300'}`} />
              <p className={`font-serif-heading text-sm ${isDark ? 'text-stone-300' : 'text-stone-600'}`}>
                No reflections found
              </p>
              <p className={`mt-1 ${isDark ? 'text-stone-500' : 'text-stone-400'}`}>
                {searchQuery || selectedMoodFilter !== 'all' || viewFilter !== 'all'
                  ? 'Try adjusting your search or aura filter.'
                  : 'Start writing to capture your memories.'}
              </p>
            </div>
          ) : (
            groupedInteractions.map((group) => (
              <div key={group.title} className="space-y-1">
                <h3 className={`px-2 text-[10px] font-bold uppercase tracking-wider font-mono ${
                  isDark ? 'text-stone-500' : 'text-stone-400'
                }`}>
                  {group.title}
                </h3>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isSelected = item.id === activeInteractionId;
                    const dateFormatted = new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    });
                    const moodMeta = item.moodAura ? MOOD_AURA_META[item.moodAura] : null;

                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          onSelectInteraction(item);
                          onCloseMobile();
                        }}
                        className={`group relative flex flex-col rounded-2xl p-3 text-left transition-all border cursor-pointer ${
                          isDark
                            ? isSelected
                              ? 'bg-stone-800 border-amber-400/80 shadow-md ring-1 ring-amber-400/50'
                              : 'bg-stone-850/60 border-stone-800/80 hover:bg-stone-800 hover:border-stone-700'
                            : isSelected
                            ? 'bg-white border-amber-400 shadow-sm ring-1 ring-amber-400/50'
                            : 'bg-white/80 border-stone-200/80 hover:bg-white hover:border-stone-300'
                        }`}
                      >
                        {/* Title & Date */}
                        <div className="flex items-start justify-between gap-2">
                          <h4
                            className={`text-xs font-bold line-clamp-1 ${
                              isSelected
                                ? isDark
                                  ? 'text-amber-300 font-serif-heading text-sm'
                                  : 'text-amber-950 font-serif-heading text-sm'
                                : isDark
                                ? 'text-stone-100 font-medium'
                                : 'text-stone-900 font-medium'
                            }`}
                          >
                            {item.title || 'Untitled Reflection'}
                          </h4>
                          <span className={`shrink-0 text-[10px] font-mono ${
                            isDark ? 'text-stone-500' : 'text-stone-400'
                          }`}>
                            {dateFormatted}
                          </span>
                        </div>

                        {/* Excerpt */}
                        <p className={`mt-1 text-[11px] line-clamp-2 leading-relaxed ${
                          isDark ? 'text-stone-400' : 'text-stone-500'
                        }`}>
                          {item.prompt || item.bodyMarkdown || item.summary || 'No text snippet...'}
                        </p>

                        {/* Badges & Actions footer */}
                        <div className="mt-2.5 flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.moodAura && moodMeta && (
                              <span
                                className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-semibold border ${
                                  isDark
                                    ? `${moodMeta.darkBg} ${moodMeta.darkText} ${moodMeta.darkBorder}`
                                    : `${moodMeta.lightBg} ${moodMeta.lightText} ${moodMeta.lightBorder}`
                                }`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${moodMeta.dotColor}`} />
                                <span>{moodMeta.label}</span>
                              </span>
                            )}
                            {item.category && (
                              <span className={`rounded-md px-1.5 py-0.5 text-[9px] font-medium ${
                                isDark ? 'bg-stone-800 text-stone-400 border border-stone-750' : 'bg-stone-100 text-stone-600'
                              }`}>
                                {item.category}
                              </span>
                            )}
                          </div>

                          {/* Quick Pin & Delete Actions */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button
                              onClick={(e) => onTogglePin(item.id, e)}
                              className="rounded p-1 text-stone-400 hover:text-amber-500 transition"
                              title={item.pinned ? 'Unstar' : 'Star'}
                            >
                              <Star
                                className={`h-3 w-3 ${item.pinned ? 'text-amber-400 fill-amber-400' : ''}`}
                              />
                            </button>
                            <button
                              onClick={(e) => onDeleteInteraction(item, e)}
                              className="rounded p-1 text-stone-400 hover:text-rose-500 transition"
                              title="Delete reflection"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bottom User Bar */}
        <div className={`border-t p-3 space-y-2 ${
          isDark ? 'border-stone-800 bg-stone-900/90' : 'border-stone-200 bg-white'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="h-8 w-8 rounded-full border border-amber-400/40 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 text-xs font-bold text-white shadow-xs">
                  {user.displayName ? user.displayName[0].toUpperCase() : 'U'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className={`truncate text-xs font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                  {user.displayName || 'Author'}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="truncate">Vault Synced</span>
                </div>
              </div>
            </div>

            <button
              onClick={onSignOut}
              className={`rounded-xl p-2 transition cursor-pointer ${
                isDark ? 'text-stone-400 hover:bg-stone-800 hover:text-rose-300' : 'text-stone-400 hover:bg-stone-100 hover:text-rose-600'
              }`}
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

