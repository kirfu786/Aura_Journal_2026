import React, { useState } from 'react';
import { signInWithGoogle } from '../firebase';
import { Sparkles, ArrowRight, AlertCircle, Lock, Sun, Moon } from 'lucide-react';

interface LandingHeroProps {
  onSignedIn?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ theme = 'light', onToggleTheme }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      await signInWithGoogle();
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`relative min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 transition-colors duration-300 ${
      theme === 'dark' ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-900'
    }`}>
      {/* Theme toggle in top right */}
      {onToggleTheme && (
        <div className="absolute top-5 right-5">
          <button
            onClick={onToggleTheme}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition cursor-pointer ${
              theme === 'dark'
                ? 'border-stone-800 bg-stone-900 text-amber-300 hover:bg-stone-800'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      )}

      {/* Colorful Background Auras */}
      <div className="absolute inset-0 -z-10 flex items-center justify-center overflow-hidden pointer-events-none">
        <div className={`h-[500px] w-[500px] rounded-full blur-3xl opacity-50 animate-aura-glow ${
          theme === 'dark'
            ? 'bg-gradient-to-tr from-violet-900/40 via-amber-700/30 to-teal-800/40'
            : 'bg-gradient-to-tr from-amber-200/70 via-rose-100/60 to-teal-100/70'
        }`} />
      </div>

      <div className={`w-full max-w-md rounded-3xl border p-8 sm:p-10 shadow-2xl backdrop-blur-md text-center transition-all ${
        theme === 'dark'
          ? 'border-stone-800/90 bg-stone-900/90 text-stone-100'
          : 'border-stone-200/90 bg-white/95 text-stone-900'
      }`}>
        {/* Brand Icon with Colorful Gradient Aura */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white shadow-lg">
          <Sparkles className="h-7 w-7" />
        </div>

        {/* Title */}
        <h1 className="mt-6 text-2xl sm:text-3xl font-serif-heading font-bold tracking-tight">
          Aura Journal
        </h1>

        {/* Subtitle */}
        <p className={`mt-3 text-sm leading-relaxed font-sans ${theme === 'dark' ? 'text-stone-400' : 'text-stone-600'}`}>
          A mindful reflection space for your thoughts, colorful mood auras, and cognitive clarity powered by Gemini.
        </p>

        {/* Sign In Button */}
        <div className="mt-8 space-y-4">
          <button
            id="google-signin-btn"
            onClick={handleSignIn}
            disabled={loading}
            className={`group relative flex w-full items-center justify-center gap-3 rounded-2xl px-6 py-3.5 text-sm font-semibold shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 cursor-pointer ${
              theme === 'dark'
                ? 'bg-white text-stone-950 hover:bg-stone-200 focus:ring-white focus:ring-offset-stone-950'
                : 'bg-stone-900 text-white hover:bg-stone-800 focus:ring-stone-900 focus:ring-offset-white'
            }`}
          >
            {loading ? (
              <div className={`h-5 w-5 animate-spin rounded-full border-2 border-t-transparent ${
                theme === 'dark' ? 'border-stone-900' : 'border-white'
              }`} />
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{loading ? 'Opening Sanctuary...' : 'Continue with Google'}</span>
            {!loading && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
          </button>

          {error && (
            <div className={`flex items-center gap-2 rounded-xl border p-3 text-xs text-left ${
              theme === 'dark'
                ? 'bg-rose-950/50 border-rose-800 text-rose-300'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className={`flex items-center justify-center gap-1.5 text-xs pt-2 ${
            theme === 'dark' ? 'text-stone-400' : 'text-stone-500'
          }`}>
            <Lock className="h-3.5 w-3.5 text-emerald-500" />
            <span>Private & isolated to your account</span>
          </div>
        </div>
      </div>
    </div>
  );
};


