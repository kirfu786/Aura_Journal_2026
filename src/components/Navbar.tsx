import React from 'react';
import { User } from 'firebase/auth';
import { logOut } from '../firebase';
import { Sparkles, BookOpen, History, Shield, CheckSquare, LogOut, User as UserIcon, Lock } from 'lucide-react';

interface NavbarProps {
  user: User | null;
  activeTab: 'editor' | 'history' | 'threat-model' | 'tests';
  setActiveTab: (tab: 'editor' | 'history' | 'threat-model' | 'tests') => void;
  entriesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeTab,
  setActiveTab,
  entriesCount,
}) => {
  const handleSignOut = async () => {
    try {
      await logOut();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200 bg-stone-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('editor')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-900 text-amber-300 shadow-xs">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-serif-heading font-bold tracking-tight text-stone-900">
                Aethel Journal
              </span>
              <span className="hidden rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900 sm:inline-block">
                Gemini 3.6 Flash
              </span>
            </div>
            <p className="text-[10px] text-stone-500 font-mono hidden md:block">
              Zero-Exposure Firestore Vault
            </p>
          </div>
        </div>

        {/* Navigation Tabs (if logged in) */}
        {user && (
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              id="nav-editor-tab"
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Write & Converse</span>
              <span className="sm:hidden">Write</span>
            </button>

            <button
              id="nav-history-tab"
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
              }`}
            >
              <History className="h-4 w-4" />
              <span>Vault History</span>
              {entriesCount > 0 && (
                <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.2 text-[10px] font-bold">
                  {entriesCount}
                </span>
              )}
            </button>

            <button
              id="nav-threat-tab"
              onClick={() => setActiveTab('threat-model')}
              className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'threat-model'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
              }`}
              title="Agentic Threat Modeling & Architecture"
            >
              <Shield className="h-4 w-4" />
              <span className="hidden md:inline">Threat Model</span>
            </button>

            <button
              id="nav-tests-tab"
              onClick={() => setActiveTab('tests')}
              className={`flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'tests'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
              }`}
              title="Functional Test Walkthroughs"
            >
              <CheckSquare className="h-4 w-4" />
              <span className="hidden md:inline">Test Walkthroughs</span>
            </button>
          </nav>
        )}

        {/* User Auth Profile & Signout */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="h-8 w-8 rounded-full border border-stone-300 object-cover shadow-xs"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-stone-600">
                    <UserIcon className="h-4 w-4" />
                  </div>
                )}
                <div className="hidden text-left lg:block">
                  <p className="text-xs font-bold text-stone-900 line-clamp-1">
                    {user.displayName || user.email || 'Authenticated User'}
                  </p>
                  <p className="text-[10px] text-emerald-700 font-mono font-medium flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" />
                    ID: {user.uid.slice(0, 6)}...
                  </p>
                </div>
              </div>

              <button
                id="sign-out-btn"
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-2xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <span className="text-xs text-stone-500">Not authenticated</span>
          )}
        </div>
      </div>
    </header>
  );
};
