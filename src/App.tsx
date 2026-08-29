import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { auth, subscribeToUserInteractions, logOut } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { JournalInteraction, UserProfile } from './types';
import { LandingHero } from './components/LandingHero';
import { Sidebar } from './components/Sidebar';
import { JournalEditor } from './components/JournalEditor';
import { CalendarModal } from './components/CalendarModal';
import { CognitiveDigestModal } from './components/CognitiveDigestModal';
import { SecurityModal } from './components/SecurityModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { doc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Sparkles, AlertCircle } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [interactions, setInteractions] = useState<JournalInteraction[]>([]);
  const [activeInteraction, setActiveInteraction] = useState<JournalInteraction | null>(null);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [interactionToDelete, setInteractionToDelete] = useState<JournalInteraction | null>(null);
  const [isDeletingInteraction, setIsDeletingInteraction] = useState<boolean>(false);

  // Global Theme State: 'light' | 'dark'
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('aura_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('aura_theme', next);
      return next;
    });
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Modals state
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isDigestOpen, setIsDigestOpen] = useState(false);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);
  const [isSidebarOpenDesktop, setIsSidebarOpenDesktop] = useState(true);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpenMobile((prev) => !prev);
    } else {
      setIsSidebarOpenDesktop((prev) => !prev);
    }
  };

  // Firebase Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
      },
      (error) => {
        console.error('Firebase Auth state error:', error);
        setAuthLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Real-time Cloud Firestore subscription (owner-isolated to current user)
  useEffect(() => {
    if (!user) {
      setInteractions([]);
      setActiveInteraction(null);
      return;
    }

    setFirestoreError(null);
    const unsubscribe = subscribeToUserInteractions(
      user.uid,
      (list) => {
        setInteractions(list);
        // If activeInteraction is set, keep it updated with latest from list
        setActiveInteraction((prev) => {
          if (!prev) {
            return list.length > 0 ? list[0] : null;
          }
          const found = list.find((item) => item.id === prev.id);
          return found || (list.length > 0 ? list[0] : null);
        });
      },
      (err) => {
        console.error('Firestore sync error:', err);
        setFirestoreError(
          'Unable to sync reflections in real-time. Please check Firestore security rules.'
        );
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Handle New Entry Creation
  const handleNewEntry = () => {
    setActiveInteraction(null);
  };

  // Handle Delete Entry from sidebar (triggers in-app modal)
  const handleDeleteInteraction = (item: JournalInteraction, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setInteractionToDelete(item);
  };

  // Perform Firestore Delete Confirmation
  const confirmDeleteInteraction = async () => {
    if (!interactionToDelete || !user) return;
    setIsDeletingInteraction(true);
    setFirestoreError(null);

    try {
      const docRef = doc(db, 'users', user.uid, 'interactions', interactionToDelete.id);
      await deleteDoc(docRef);
      if (activeInteraction?.id === interactionToDelete.id) {
        setActiveInteraction(null);
      }
      setInteractionToDelete(null);
    } catch (err: any) {
      console.error('Delete failed:', err);
      setFirestoreError(`Could not delete reflection: ${err?.message || 'Database permission error'}`);
      setInteractionToDelete(null);
    } finally {
      setIsDeletingInteraction(false);
    }
  };

  // Toggle Pinned status
  const handleTogglePin = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!user) return;
    const target = interactions.find((i) => i.id === id);
    if (!target) return;

    try {
      const updated = { ...target, pinned: !target.pinned, updatedAt: new Date().toISOString() };
      const docRef = doc(db, 'users', user.uid, 'interactions', id);
      await setDoc(docRef, updated, { merge: true });
    } catch (err) {
      console.error('Pin toggle failed:', err);
    }
  };

  // Handle Sign Out
  const handleSignOut = async () => {
    try {
      await logOut();
      setActiveInteraction(null);
      setInteractions([]);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Loading Screen
  if (authLoading) {
    return (
      <div className={`flex min-h-screen flex-col items-center justify-center transition-colors duration-300 ${
        theme === 'dark' ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-700'
      }`}>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-amber-300 shadow-md animate-pulse">
          <Sparkles className="h-6 w-6" />
        </div>
        <p className="mt-4 font-serif-heading text-base font-bold text-amber-500">
          Aura Journal
        </p>
        <p className="text-xs text-stone-400 font-mono mt-1">
          Opening your private reflection vault...
        </p>
      </div>
    );
  }

  // Unauthenticated Landing Page
  if (!user) {
    return (
      <div className={`min-h-screen font-sans selection:bg-amber-400 selection:text-stone-900 ${
        theme === 'dark' ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-900'
      }`}>
        <LandingHero theme={theme} onToggleTheme={toggleTheme} />
      </div>
    );
  }

  // User Profile adapter
  const userProfile: UserProfile = {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans selection:bg-amber-400 selection:text-stone-900 transition-colors duration-300 ${
      theme === 'dark' ? 'bg-stone-950 text-stone-100' : 'bg-stone-50 text-stone-900'
    }`}>
      {/* Real-time Sync Error Notification */}
      {firestoreError && (
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-300 p-3 text-xs text-amber-900 shadow-lg">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>{firestoreError}</span>
        </div>
      )}

      {/* Left Collapsible Timeline & Search Sidebar */}
      <Sidebar
        user={userProfile}
        interactions={interactions}
        activeInteractionId={activeInteraction?.id || null}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectInteraction={(selected) => setActiveInteraction(selected)}
        onNewEntry={handleNewEntry}
        onDeleteInteraction={handleDeleteInteraction}
        onTogglePin={handleTogglePin}
        onOpenCalendar={() => setIsCalendarOpen(true)}
        onOpenDigest={() => setIsDigestOpen(true)}
        onOpenSecurity={() => setIsSecurityOpen(true)}
        onSignOut={handleSignOut}
        isOpenMobile={isSidebarOpenMobile}
        onCloseMobile={() => setIsSidebarOpenMobile(false)}
        isOpenDesktop={isSidebarOpenDesktop}
      />

      {/* Main Journal Canvas & Cognitive Companion */}
      <main className="flex flex-1 flex-col overflow-hidden relative">
        <JournalEditor
          user={userProfile}
          activeInteraction={activeInteraction}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSaveComplete={(saved) => {
            setActiveInteraction(saved);
          }}
          onDeleteComplete={(id) => {
            if (activeInteraction?.id === id) {
              setActiveInteraction(null);
            }
          }}
          onNewEntryRequest={handleNewEntry}
          onToggleSidebar={handleToggleSidebar}
          isSidebarOpen={isSidebarOpenDesktop}
        />
      </main>

      {/* Interactive Modals */}
      <CalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        interactions={interactions}
        onSelectInteraction={(selected) => setActiveInteraction(selected)}
        theme={theme}
      />

      <CognitiveDigestModal
        isOpen={isDigestOpen}
        onClose={() => setIsDigestOpen(false)}
        interactions={interactions}
        theme={theme}
      />

      <SecurityModal
        isOpen={isSecurityOpen}
        onClose={() => setIsSecurityOpen(false)}
        userUid={user.uid}
        theme={theme}
      />

      <DeleteConfirmModal
        isOpen={interactionToDelete !== null}
        onClose={() => setInteractionToDelete(null)}
        onConfirm={confirmDeleteInteraction}
        title={interactionToDelete?.title || 'Untitled Reflection'}
        theme={theme}
        isDeleting={isDeletingInteraction}
      />
    </div>
  );
}
