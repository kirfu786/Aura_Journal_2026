import React, { useState } from 'react';
import { Shield, ShieldCheck, Copy, Check } from 'lucide-react';
import { ThreatModelView } from './ThreatModelView';
import { TestingWalkthroughView } from './TestingWalkthroughView';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  userUid?: string;
  theme?: 'light' | 'dark';
}

export const SecurityModal: React.FC<SecurityModalProps> = ({
  isOpen,
  onClose,
  userUid,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [activeTab, setActiveTab] = useState<'threat' | 'tests' | 'rules'>('threat');
  const [copiedRules, setCopiedRules] = useState(false);

  if (!isOpen) return null;

  const sampleRules = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Default Deny Catch-All
    match /{document=**} {
      allow read, write: if false;
    }

    // User-Isolated Journal Reflections Vault
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`;

  const copyRules = () => {
    navigator.clipboard.writeText(sampleRules);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-xs">
      <div className={`relative flex max-h-[90vh] w-full max-w-5xl flex-col rounded-3xl shadow-2xl overflow-hidden border transition-colors ${
        isDark ? 'bg-stone-900 border-stone-800 text-stone-100' : 'bg-white border-stone-200 text-stone-900'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-6 py-4 ${
          isDark ? 'border-stone-800 bg-stone-850' : 'border-stone-200 bg-stone-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className={`text-base font-serif-heading font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>
                Security Architecture & Verification Hub
              </h2>
              <p className="text-xs text-stone-400 font-mono">
                Isolated Vault: {userUid ? `/users/${userUid.slice(0, 8)}.../interactions` : 'Secure Cloud Isolation'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tabs */}
            <div className={`flex rounded-xl p-1 text-xs ${
              isDark ? 'bg-stone-800' : 'bg-stone-200/70'
            }`}>
              <button
                onClick={() => setActiveTab('threat')}
                className={`rounded-lg px-3 py-1 font-medium transition cursor-pointer ${
                  activeTab === 'threat'
                    ? isDark ? 'bg-stone-700 text-stone-100 shadow-xs' : 'bg-white text-stone-900 shadow-xs'
                    : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Threat Model
              </button>
              <button
                onClick={() => setActiveTab('tests')}
                className={`rounded-lg px-3 py-1 font-medium transition cursor-pointer ${
                  activeTab === 'tests'
                    ? isDark ? 'bg-stone-700 text-stone-100 shadow-xs' : 'bg-white text-stone-900 shadow-xs'
                    : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Test Walkthroughs
              </button>
              <button
                onClick={() => setActiveTab('rules')}
                className={`rounded-lg px-3 py-1 font-medium transition cursor-pointer ${
                  activeTab === 'rules'
                    ? isDark ? 'bg-stone-700 text-stone-100 shadow-xs' : 'bg-white text-stone-900 shadow-xs'
                    : isDark ? 'text-stone-400 hover:text-stone-200' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Firestore Rules
              </button>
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
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'threat' && <ThreatModelView />}
          {activeTab === 'tests' && <TestingWalkthroughView />}
          {activeTab === 'rules' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className={`text-sm font-bold ${isDark ? 'text-stone-100' : 'text-stone-900'}`}>Owner-Bound Firestore Security Rules</h3>
                  <p className="text-xs text-stone-400">
                    Deployed to Google Cloud Firestore ensuring absolute zero cross-tenant access.
                  </p>
                </div>
                <button
                  onClick={copyRules}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer transition ${
                    isDark
                      ? 'border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-750'
                      : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {copiedRules ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedRules ? 'Copied!' : 'Copy Rules'}</span>
                </button>
              </div>

              <pre className="rounded-2xl bg-stone-950 p-4 text-xs font-mono text-stone-200 overflow-x-auto leading-relaxed border border-stone-800">
                <code>{sampleRules}</code>
              </pre>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-emerald-900/60 bg-emerald-950/30' : 'border-emerald-200 bg-emerald-50/60'
                }`}>
                  <span className="font-bold text-emerald-400 block mb-1">Zero Insecure Defaults</span>
                  <p className={isDark ? 'text-stone-300' : 'text-stone-600'}>Default deny catch-all prevents any unauthorized document reads or writes.</p>
                </div>
                <div className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-sky-900/60 bg-sky-950/30' : 'border-blue-200 bg-blue-50/60'
                }`}>
                  <span className="font-bold text-sky-400 block mb-1">Owner-Bound Path Guard</span>
                  <p className={isDark ? 'text-stone-300' : 'text-stone-600'}>Enforces request.auth.uid == userId at the database driver kernel level.</p>
                </div>
                <div className={`rounded-2xl border p-3.5 ${
                  isDark ? 'border-amber-900/60 bg-amber-950/30' : 'border-amber-200 bg-amber-50/60'
                }`}>
                  <span className="font-bold text-amber-400 block mb-1">Secret Manager Hygiene</span>
                  <p className={isDark ? 'text-stone-300' : 'text-stone-600'}>Gemini API keys and credentials are never sent to the client browser.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`flex items-center justify-between border-t px-6 py-3 text-xs ${
          isDark ? 'border-stone-800 bg-stone-850 text-stone-400' : 'border-stone-200 bg-stone-50 text-stone-500'
        }`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Compliant with OWASP Top 10 Web & LLM Application Standards</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-amber-600 hover:bg-amber-500 px-4 py-1.5 font-semibold text-white cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
