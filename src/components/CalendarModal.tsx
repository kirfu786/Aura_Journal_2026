import React, { useState } from 'react';
import { JournalInteraction, MoodAura } from '../types';
import { Calendar as CalendarIcon, Flame, BookOpen, Sparkles, ChevronLeft, ChevronRight, Award } from 'lucide-react';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  interactions: JournalInteraction[];
  onSelectInteraction: (interaction: JournalInteraction) => void;
  theme?: 'light' | 'dark';
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  onClose,
  interactions,
  onSelectInteraction,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [currentDate, setCurrentDate] = useState(new Date());

  if (!isOpen) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // First day of current month
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  // Total days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Map interactions to date strings YYYY-MM-DD
  const entriesByDate: Record<string, JournalInteraction[]> = {};
  interactions.forEach((item) => {
    const d = new Date(item.createdAt);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!entriesByDate[dateKey]) {
      entriesByDate[dateKey] = [];
    }
    entriesByDate[dateKey].push(item);
  });

  // Calculate Streak
  let streak = 0;
  let checkDate = new Date();
  while (true) {
    const key = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
    if (entriesByDate[key] && entriesByDate[key].length > 0) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      if (streak === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
        const yesterdayKey = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
        if (entriesByDate[yesterdayKey] && entriesByDate[yesterdayKey].length > 0) {
          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  // Total words written across all entries
  const totalWords = interactions.reduce((acc, curr) => acc + (curr.wordCount || 0), 0);

  // Top Mood
  const moodCounts: Record<string, number> = {};
  interactions.forEach((i) => {
    if (i.moodAura) {
      moodCounts[i.moodAura] = (moodCounts[i.moodAura] || 0) + 1;
    }
  });
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'clarity';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-xs">
      <div className={`relative flex max-h-[90vh] w-full max-w-3xl flex-col rounded-3xl shadow-2xl overflow-hidden border transition-colors ${
        isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-6 py-4 ${
          isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-stone-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <CalendarIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className={`text-base font-serif-heading font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                Journal Calendar & Consistency Streaks
              </h2>
              <p className="text-xs text-stone-400">Track your daily introspective rhythm</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`rounded-xl p-2 cursor-pointer transition ${
              isDark ? 'text-stone-400 hover:bg-stone-800 hover:text-stone-200' : 'text-stone-400 hover:bg-stone-200 hover:text-stone-700'
            }`}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className={`rounded-2xl border p-3.5 text-center ${
              isDark ? 'border-amber-900/60 bg-amber-950/30' : 'border-amber-200 bg-amber-50/70'
            }`}>
              <div className="flex items-center justify-center gap-1 text-amber-500 text-xs font-semibold mb-1">
                <Flame className="h-4 w-4" />
                <span>Streak</span>
              </div>
              <p className="text-2xl font-bold text-amber-400 font-serif-heading">{streak} {streak === 1 ? 'Day' : 'Days'}</p>
            </div>

            <div className={`rounded-2xl border p-3.5 text-center ${
              isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-stone-50'
            }`}>
              <div className="flex items-center justify-center gap-1 text-stone-400 text-xs font-semibold mb-1">
                <BookOpen className="h-4 w-4" />
                <span>Total Entries</span>
              </div>
              <p className={`text-2xl font-bold font-serif-heading ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>{interactions.length}</p>
            </div>

            <div className={`rounded-2xl border p-3.5 text-center ${
              isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-stone-50'
            }`}>
              <div className="flex items-center justify-center gap-1 text-stone-400 text-xs font-semibold mb-1">
                <Award className="h-4 w-4" />
                <span>Total Words</span>
              </div>
              <p className={`text-2xl font-bold font-serif-heading ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>{totalWords.toLocaleString()}</p>
            </div>

            <div className={`rounded-2xl border p-3.5 text-center ${
              isDark ? 'border-teal-900/60 bg-teal-950/30' : 'border-teal-200 bg-teal-50/70'
            }`}>
              <div className="flex items-center justify-center gap-1 text-teal-400 text-xs font-semibold mb-1">
                <Sparkles className="h-4 w-4" />
                <span>Dominant Mood</span>
              </div>
              <p className="text-sm font-bold text-teal-300 capitalize mt-1.5">{topMood}</p>
            </div>
          </div>

          {/* Calendar Month Navigation */}
          <div className={`rounded-3xl border p-5 shadow-xs ${
            isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-white'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-base font-serif-heading font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                {monthNames[month]} {year}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={prevMonth}
                  className={`rounded-xl border p-1.5 cursor-pointer transition ${
                    isDark ? 'border-stone-700 text-stone-300 hover:bg-stone-800' : 'border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextMonth}
                  className={`rounded-xl border p-1.5 cursor-pointer transition ${
                    isDark ? 'border-stone-700 text-stone-300 hover:bg-stone-800' : 'border-stone-200 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="h-16 rounded-xl" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dayKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const dayEntries = entriesByDate[dayKey] || [];
                const hasEntries = dayEntries.length > 0;
                const isToday =
                  new Date().getDate() === dayNum &&
                  new Date().getMonth() === month &&
                  new Date().getFullYear() === year;

                return (
                  <div
                    key={`day-${dayNum}`}
                    onClick={() => {
                      if (hasEntries) {
                        onSelectInteraction(dayEntries[0]);
                        onClose();
                      }
                    }}
                    className={`relative flex h-16 flex-col justify-between rounded-xl border p-1.5 transition ${
                      hasEntries
                        ? isDark
                          ? 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 cursor-pointer'
                          : 'border-amber-300 bg-amber-50/60 hover:bg-amber-100/60 cursor-pointer shadow-xs'
                        : isDark
                        ? 'border-stone-800 bg-stone-900/50 text-stone-500'
                        : 'border-stone-100 bg-stone-50/40 text-stone-400'
                    } ${isToday ? (isDark ? 'ring-2 ring-amber-400' : 'ring-2 ring-stone-900') : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold ${
                        isToday ? (isDark ? 'text-amber-400 font-bold' : 'text-stone-900 font-bold') : ''
                      }`}>
                        {dayNum}
                      </span>
                      {hasEntries && (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white">
                          {dayEntries.length}
                        </span>
                      )}
                    </div>

                    {hasEntries && (
                      <p className={`line-clamp-1 text-[10px] ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                        {dayEntries[0].title || 'Entry'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
