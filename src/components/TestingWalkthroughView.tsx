import React, { useState } from 'react';
import { CheckSquare, CheckCircle2, PlayCircle, Shield, Database, Sparkles, UserCheck, AlertCircle, Compass, Volume2, Mic, BrainCircuit } from 'lucide-react';

interface TestCase {
  id: string;
  category: string;
  name: string;
  description: string;
  preconditions: string;
  steps: string[];
  expectedResult: string;
}

const TEST_CASES: TestCase[] = [
  {
    id: 'TC-AUTH-01',
    category: 'Authentication',
    name: 'Federated Google Sign-In Flow',
    description: 'Verify user can successfully sign in via Firebase Auth Google provider popup.',
    preconditions: 'User is logged out and on the landing page.',
    steps: [
      'Navigate to the application root.',
      'Click the "Enter Sanctuary with Google" button (#google-signin-btn).',
      'Select and authenticate with a valid Google account in the popup dialog.',
    ],
    expectedResult: 'Authentication state changes, user photo/name appears in navbar, and the dashboard transitions directly to the Journal Editor.',
  },
  {
    id: 'TC-AUTH-02',
    category: 'Authentication',
    name: 'Secure Session Sign Out',
    description: 'Verify user can terminate their session and return to the unauthenticated landing page.',
    preconditions: 'User is authenticated.',
    steps: [
      'Click the "Sign Out" button (#sign-out-btn) in the top navbar.',
    ],
    expectedResult: 'Firebase Auth clears local session token, private journal state unmounts, and the landing page is displayed.',
  },
  {
    id: 'TC-PERSONA-01',
    category: 'Cognitive Mentors',
    name: 'Cognitive Lens Switching & Distinct System Logic',
    description: 'Verify selecting different cognitive lenses adjusts the philosophical archetype and prompting style.',
    preconditions: 'User is logged in on the "Write & Converse" view.',
    steps: [
      'Click through the 5 mentor lenses (Compassionate Listener, Socratic Questioner, Stoic Philosopher, Creative Catalyst, Strategic Architect).',
      'Select "Stoic Philosopher" and send a prompt about a frustrating roadblock.',
    ],
    expectedResult: 'Gemini responds with Stoic tenets (dichotomy of control, amor fati, resilience) tagged with the Stoic lens badge in the interaction history.',
  },
  {
    id: 'TC-SOUND-01',
    category: 'Audio Soundscapes',
    name: 'Procedural Web Audio Engine Playback & Volume Control',
    description: 'Verify synthesized focus soundscapes generate binaural alpha beats, rain, solfeggio frequencies, and crackling fire locally.',
    preconditions: 'Audio context permitted in user browser.',
    steps: [
      'Click the Soundscapes control in the editor header.',
      'Select "Alpha Wave (10Hz Flow)" or "Forest Solfeggio (528Hz)".',
      'Adjust the volume slider.',
    ],
    expectedResult: 'Procedural synthesized audio plays immediately without downloading external audio files, and volume scales smoothly.',
  },
  {
    id: 'TC-VOICE-01',
    category: 'Voice Dictation',
    name: 'Stream-of-Consciousness Web Speech Dictation',
    description: 'Verify user can speak their reflections and have continuous transcription stream into the input buffer.',
    preconditions: 'Microphone access granted in supported browser.',
    steps: [
      'Click the Microphone button inside the input textarea.',
      'Speak a stream-of-consciousness reflection.',
      'Click the microphone button again or press Enter.',
    ],
    expectedResult: 'Microphone pulses with recording state and live voice transcript appends to the reflection buffer without data loss.',
  },
  {
    id: 'TC-ZEN-01',
    category: 'Focus & UX',
    name: 'Zen Immersion Mode (Distraction-Free Canvas)',
    description: 'Verify toggle into fullscreen distraction-free writing environment.',
    preconditions: 'User on Write & Converse tab.',
    steps: [
      'Click "Zen Focus" in the top right utility toolbar.',
      'Observe layout transitions.',
      'Click "Exit Zen" to return.',
    ],
    expectedResult: 'The workspace smoothly expands into a dark, distraction-free writing sanctuary with soft spotlighting and real-time word counting.',
  },
  {
    id: 'TC-JOURNAL-01',
    category: 'Conversational Journal',
    name: 'Initial Prompt Submission & Gemini Response',
    description: 'Verify user can input a reflection prompt and receive a structured reply from Gemini 3.6 Flash.',
    preconditions: 'User is logged in on "Write & Converse" tab.',
    steps: [
      'Enter a reflection prompt into the textarea (#journal-input-textarea).',
      'Select an AI intent mode (Reflection, Brainstorm, or Action Plan).',
      'Click Send (#send-prompt-btn) or press Enter.',
    ],
    expectedResult: 'User message renders in right-aligned dark bubble, loading indicator appears, and Gemini returns formatted markdown in left-aligned card.',
  },
  {
    id: 'TC-JOURNAL-02',
    category: 'Conversational Journal',
    name: 'Multi-Turn Conversational Dialogue',
    description: 'Verify multi-turn memory maintains previous context when sending follow-up prompts.',
    preconditions: 'User has at least 1 turn already in the current session.',
    steps: [
      'Enter a follow-up question referencing the previous turn into #journal-input-textarea.',
      'Press Send.',
    ],
    expectedResult: 'The backend proxy forwards conversation history array to Gemini API, and Gemini contextually answers the follow-up question.',
  },
  {
    id: 'TC-JOURNAL-03',
    category: 'Conversational Journal',
    name: 'Session Synthesis, Mood Aura & Takeaways Extraction',
    description: 'Verify user can trigger automated summary, emotional aura categorization, and key takeaways extraction.',
    preconditions: 'Current session has at least 2 conversational turns.',
    steps: [
      'Click "Synthesize Mood & Takeaways" (#summarize-entry-btn).',
    ],
    expectedResult: 'Confetti celebration triggers; Mood Aura card (Clarity/Peace/Gratitude) displays mood score, session synthesis quote, tomorrow\'s question, and key takeaways sync to Firestore.',
  },
  {
    id: 'TC-DIGEST-01',
    category: 'Cognitive Intelligence',
    name: 'Cross-Reflection Weekly Mind Digest Synthesis',
    description: 'Verify multi-entry analysis identifying recurring psychological patterns across past vault entries.',
    preconditions: 'At least 1 entry saved in vault history.',
    steps: [
      'Navigate to Vault History (#nav-history-tab).',
      'Click "Weekly Mind Digest".',
    ],
    expectedResult: 'Modal opens; Gemini synthesizes cross-reflection dominant themes, emotional trajectory, recurring breakthroughs, and recommendations for next week.',
  },
  {
    id: 'TC-STORAGE-01',
    category: 'Persistence & Firestore',
    name: 'Guaranteed Input-to-Save Persistence & Pinned Entries',
    description: 'Verify that every turn and metadata update is saved to the user-isolated Firestore path.',
    preconditions: 'User is authenticated with a valid UID.',
    steps: [
      'Send any prompt or update the entry title (#journal-title-input).',
      'Toggle the Pin icon to mark as favorite.',
      'Observe the sync status indicator in the session header.',
    ],
    expectedResult: 'Status shows "Isolated & Synced". Document is written under /users/{userId}/interactions/{interactionId} with pinned state.',
  },
  {
    id: 'TC-STORAGE-02',
    category: 'Persistence & Firestore',
    name: 'Zero-Crash Payload Hygiene (Undefined Stripping)',
    description: 'Verify Firestore write rejects no payloads due to optional/undefined fields.',
    preconditions: 'New entry created without summary or tags.',
    steps: [
      'Create and save a quick 1-turn entry without generating summary.',
    ],
    expectedResult: 'sanitizeForFirestore strips undefined fields before calling setDoc; no unhandled Firestore SDK exceptions occur.',
  },
  {
    id: 'TC-HISTORY-01',
    category: 'History & Archive',
    name: 'Real-Time History Retrieval, Mood Filters & Search',
    description: 'Verify past journal entries load dynamically and can be filtered by keyword, mood aura, or category.',
    preconditions: 'At least 2 past entries exist in Firestore.',
    steps: [
      'Navigate to "Vault History" tab (#nav-history-tab).',
      'Type a keyword into the search bar (#history-search-input).',
      'Click on a Mood filter chip (e.g. "Clarity" or "Peace").',
    ],
    expectedResult: 'Grid updates in real-time to display only matching entries with accurate turn counts and timestamps.',
  },
  {
    id: 'TC-HISTORY-02',
    category: 'History & Archive',
    name: 'Resume Past Conversation in Editor',
    description: 'Verify user can open a historical entry and continue chatting with Gemini.',
    preconditions: 'User is on the History tab.',
    steps: [
      'Click any entry card to open the detail modal.',
      'Click "Continue Conversation in Editor" (#resume-conversation-btn).',
    ],
    expectedResult: 'Editor tab loads with full past message history, summary, and metadata; user can submit new follow-up turns.',
  },
  {
    id: 'TC-HISTORY-03',
    category: 'History & Archive',
    name: 'Entry Deletion & Markdown Export',
    description: 'Verify an entry can be exported to a .md file and deleted from Firestore.',
    preconditions: 'User has at least 1 entry.',
    steps: [
      'Click the download icon on an entry card to download Markdown file.',
      'Click the delete trash icon and confirm deletion in the confirmation prompt.',
    ],
    expectedResult: 'Markdown file downloads to local machine; document is deleted from Firestore and disappears immediately from history.',
  },
  {
    id: 'TC-SECURITY-01',
    category: 'Security & Access Control',
    name: 'Tenant Isolation Rule Enforcement',
    description: 'Verify Firestore rules prevent cross-user document access.',
    preconditions: 'Two distinct Google accounts.',
    steps: [
      'Sign in as User A and create an entry.',
      'Sign out and sign in as User B.',
      'Check History tab.',
    ],
    expectedResult: 'User B sees 0 entries. User B cannot query or read User A documents due to rule: match /users/{userId}/interactions/{interactionId} allow read, write: if request.auth.uid == userId.',
  },
];

export const TestingWalkthroughView: React.FC = () => {
  const [completedTests, setCompletedTests] = useState<Record<string, boolean>>({});

  const toggleTest = (id: string) => {
    setCompletedTests((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const completedCount = Object.values(completedTests).filter(Boolean).length;
  const totalCount = TEST_CASES.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="mx-auto max-w-5xl py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 uppercase tracking-wider">
            <CheckSquare className="h-4 w-4 text-amber-700" />
            <span>Functional Stability & Quality Assurance</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold font-serif-heading tracking-tight text-stone-900">
            End-to-End Testing Walkthrough Suite
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Comprehensive step-by-step test walkthroughs for every feature: Cognitive Mentors, Procedural Soundscapes, Voice Dictation, Mood Auras, Weekly Mind Digest, and Firestore Isolation.
          </p>
        </div>

        {/* Progress Badge */}
        <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-xs">
          <div className="text-right">
            <div className="text-xs font-semibold text-stone-700">Verification Progress</div>
            <div className="text-sm font-bold text-stone-900">{completedCount} of {totalCount} Passed ({progressPercent}%)</div>
          </div>
          <div className="h-10 w-10 rounded-full border-4 border-stone-200 border-t-amber-700 flex items-center justify-center text-xs font-bold text-stone-800">
            {progressPercent}%
          </div>
        </div>
      </div>

      {/* Test Cases List */}
      <div className="mt-8 space-y-4">
        {TEST_CASES.map((tc) => {
          const isDone = !!completedTests[tc.id];
          return (
            <div
              key={tc.id}
              className={`rounded-2xl border p-5 shadow-xs transition ${
                isDone
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-stone-200 bg-white hover:border-stone-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTest(tc.id)}
                    className="mt-0.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <div className="h-5 w-5 rounded-md border-2 border-stone-300 hover:border-stone-500" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-stone-500">{tc.id}</span>
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                        {tc.category}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-stone-900">{tc.name}</h3>
                    <p className="mt-1 text-xs text-stone-600">{tc.description}</p>
                  </div>
                </div>

                <button
                  onClick={() => toggleTest(tc.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {isDone ? 'Passed' : 'Mark as Tested'}
                </button>
              </div>

              {/* Steps and Results */}
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-stone-100 pt-3 md:grid-cols-2 text-xs">
                <div>
                  <span className="font-semibold text-stone-700 uppercase tracking-wider text-[10px]">
                    Execution Steps:
                  </span>
                  <ol className="mt-1.5 list-decimal list-inside space-y-1 text-stone-600">
                    {tc.steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>

                <div>
                  <span className="font-semibold text-stone-700 uppercase tracking-wider text-[10px]">
                    Expected Outcome:
                  </span>
                  <p className="mt-1.5 text-stone-600 leading-relaxed bg-stone-50 p-2.5 rounded-xl border border-stone-200/70">
                    {tc.expectedResult}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
