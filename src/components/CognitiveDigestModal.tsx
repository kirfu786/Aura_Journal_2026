import React, { useState } from 'react';
import { JournalInteraction, CognitiveDigest } from '../types';
import { Sparkles, Brain, CheckCircle2, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CognitiveDigestModalProps {
  isOpen: boolean;
  onClose: () => void;
  interactions: JournalInteraction[];
  theme?: 'light' | 'dark';
}

export const CognitiveDigestModal: React.FC<CognitiveDigestModalProps> = ({
  isOpen,
  onClose,
  interactions,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [digest, setDigest] = useState<CognitiveDigest | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerateDigest = async () => {
    if (interactions.length === 0) {
      setError('Please create at least one journal entry first to analyze your cognitive trajectory.');
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);

      const recentSample = interactions.slice(0, 10).map((i) => ({
        title: i.title,
        prompt: i.prompt,
        summary: i.summary,
        category: i.category,
        moodAura: i.moodAura,
        createdAt: i.createdAt,
      }));

      const res = await fetch('/api/digest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries: recentSample }),
      });

      if (!res.ok) {
        throw new Error(`Digest generation failed with status: ${res.status}`);
      }

      const data = await res.json();
      setDigest(data);

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    } catch (err: any) {
      console.error('Digest error:', err);
      setError(err?.message || 'Failed to synthesize cognitive digest. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-xs">
      <div className={`relative flex max-h-[90vh] w-full max-w-2xl flex-col rounded-3xl shadow-2xl overflow-hidden border transition-colors ${
        isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-6 py-4 ${
          isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-stone-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className={`text-base font-serif-heading font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                Weekly Cognitive Mind Digest
              </h2>
              <p className="text-xs text-stone-400">
                Multi-entry psychological trajectory synthesis by Gemini
              </p>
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
          {!digest ? (
            <div className={`rounded-3xl border p-8 text-center space-y-4 ${
              isDark ? 'border-stone-800 bg-stone-850/60' : 'border-stone-200 bg-stone-50/70'
            }`}>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400 border border-violet-500/30">
                <Brain className="h-7 w-7" />
              </div>
              <div>
                <h3 className={`text-base font-serif-heading font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                  Synthesize Your Thinking Patterns
                </h3>
                <p className={`mx-auto mt-2 max-w-md text-xs leading-relaxed ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
                  Gemini analyzes themes, emotional shifts, and recurring inquiries across your recent {interactions.length} {interactions.length === 1 ? 'entry' : 'entries'} to reveal your dominant mindset and actionable recommendations.
                </p>
              </div>

              {error && (
                <div className={`rounded-xl p-3 text-xs border ${
                  isDark ? 'bg-rose-950/70 border-rose-800 text-rose-300' : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerateDigest}
                disabled={isGenerating || interactions.length === 0}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 px-6 py-3 text-xs font-semibold text-white shadow-xs disabled:opacity-50 cursor-pointer transition"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-white" />
                    <span>Analyzing Neural Trajectory...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-white" />
                    <span>Generate Mind Digest</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Overall Theme */}
              <div className={`rounded-3xl border p-5 ${
                isDark ? 'border-violet-900/60 bg-violet-950/30' : 'border-indigo-200 bg-indigo-50/50'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-wider text-violet-400 block mb-1">
                  Dominant Cognitive Theme
                </span>
                <h3 className={`text-lg font-serif-heading font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                  "{digest.overallTheme}"
                </h3>
                <p className={`mt-2 text-xs leading-relaxed ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                  {digest.emotionalTrajectory}
                </p>
              </div>

              {/* Breakthrough Insights */}
              {digest.breakthroughInsights && digest.breakthroughInsights.length > 0 && (
                <div className={`rounded-3xl border p-5 shadow-xs ${
                  isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-white'
                }`}>
                  <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2 ${
                    isDark ? 'text-stone-200' : 'text-stone-900'
                  }`}>
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    Key Breakthrough Insights
                  </h4>
                  <div className="space-y-2">
                    {digest.breakthroughInsights.map((insight, idx) => (
                      <div key={idx} className={`flex items-start gap-2 text-xs ${isDark ? 'text-stone-300' : 'text-stone-700'}`}>
                        <span className="font-bold text-amber-500">•</span>
                        <span>{insight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Focus for Next Week */}
              {digest.recommendedFocus && (
                <div className={`rounded-3xl border p-5 ${
                  isDark ? 'border-amber-900/60 bg-amber-950/30' : 'border-amber-200 bg-amber-50/60'
                }`}>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                    Recommended Mental Anchor
                  </span>
                  <p className={`text-xs font-medium leading-relaxed ${isDark ? 'text-amber-200' : 'text-amber-950'}`}>
                    {digest.recommendedFocus}
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleGenerateDigest}
                  disabled={isGenerating}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                    isDark
                      ? 'border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-750'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>Refresh Synthesis</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
