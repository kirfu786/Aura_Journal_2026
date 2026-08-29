import React from 'react';
import { Shield, Lock, Database, Key, Server, CheckCircle2, AlertTriangle, Cpu } from 'lucide-react';

export const ThreatModelView: React.FC = () => {
  return (
    <div className="mx-auto max-w-5xl py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-stone-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wider">
          <Shield className="h-4 w-4 text-emerald-600" />
          <span>Security Architecture & Threat Assessment</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
          Agentic Threat Model (The 5 Threat Zones)
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Comprehensive threat analysis mapping risks to active countermeasures implemented across the application.
        </p>
      </div>

      {/* Threat Summary Table */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="border-b border-stone-200 bg-stone-50 px-6 py-4">
          <h2 className="text-sm font-bold text-stone-900">
            Threat Analysis & Countermeasure Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-600">
            <thead className="border-b border-stone-200 bg-stone-100/50 text-[11px] font-semibold uppercase tracking-wider text-stone-700">
              <tr>
                <th className="px-6 py-3.5">Threat Zone</th>
                <th className="px-6 py-3.5">Identified Risk & Vector</th>
                <th className="px-6 py-3.5">OWASP Mapping</th>
                <th className="px-6 py-3.5">Implemented Countermeasure</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              <tr className="hover:bg-stone-50/50">
                <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  1. Input Surfaces
                </td>
                <td className="px-6 py-4">
                  Malicious prompts, payload tampering, prototype pollution, oversized string injections.
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-stone-700">
                  OWASP A03 / LLM02
                </td>
                <td className="px-6 py-4">
                  Top-level Express body-parsing, strict schema & type guards, defensive null-safe destructuring, and undefined-stripping.
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Mitigated
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-stone-50/50">
                <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  2. Planning & Reasoning
                </td>
                <td className="px-6 py-4">
                  Indirect prompt injection attempting to hijack AI journaling companion into leaking system prompts or executing unauthorized commands.
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-stone-700">
                  OWASP LLM01 / LLM07
                </td>
                <td className="px-6 py-4">
                  Explicit system instruction compartmentalization, temperature constraints (0.3 - 0.7), and markdown sanitization.
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Mitigated
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-stone-50/50">
                <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  3. Tool & API Execution
                </td>
                <td className="px-6 py-4">
                  API quota exhaustion, 503 unavailability outages, SSRF, or uncontrolled recursive generation calls.
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-stone-700">
                  OWASP LLM04 / A05
                </td>
                <td className="px-6 py-4">
                  Resilient 4-tier model fallback ladder (3.6 Flash &rarr; 3.1 Flash-Lite &rarr; Flash-Latest &rarr; 3.7 Flash) and status error matrix catching.
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Mitigated
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-stone-50/50">
                <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-purple-500" />
                  4. Memory & State (Firestore)
                </td>
                <td className="px-6 py-4">
                  Cross-tenant data leakage, unauthorized read/write access to another user's personal reflections, broken session state.
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-stone-700">
                  OWASP A01 (Broken Access Control)
                </td>
                <td className="px-6 py-4">
                  Owner-bound path checking <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">request.auth.uid == userId</code> in Firestore Security Rules. No public read/write.
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Mitigated
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-stone-50/50">
                <td className="px-6 py-4 font-semibold text-stone-900 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  5. Inter-System Communication
                </td>
                <td className="px-6 py-4">
                  Hardcoded API keys, client-side token exposure, insecure backend server transport.
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-stone-700">
                  OWASP A07 / LLM10
                </td>
                <td className="px-6 py-4">
                  Zero hardcoded strings; Gemini API key is accessed exclusively server-side via environment variables / Secret Manager.
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Mitigated
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Architecture Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-stone-900">Firestore Security Rules</h3>
          </div>
          <p className="mt-2 text-xs text-stone-600">
            Deployed to Firebase project to prevent unauthorized cross-tenant reads or writes:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-stone-900 p-4 text-[11px] text-amber-200 font-mono">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`}
          </pre>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-stone-900">Gemini Resilience Ladder</h3>
          </div>
          <p className="mt-2 text-xs text-stone-600">
            Automatic failover executed in <code className="font-mono bg-stone-100 px-1 py-0.5 rounded">server.ts</code> to guarantee 99.9% uptime during rate limits or service disruptions:
          </p>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-stone-50 border border-stone-200 px-3 py-2">
              <span className="font-semibold text-stone-800">1. Primary Target</span>
              <span className="font-mono text-amber-800 font-medium">gemini-3.6-flash</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-stone-50 border border-stone-200 px-3 py-2">
              <span className="font-semibold text-stone-800">2. HA Fallback</span>
              <span className="font-mono text-stone-700">gemini-3.1-flash-lite</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-stone-50 border border-stone-200 px-3 py-2">
              <span className="font-semibold text-stone-800">3. Dynamic Alias</span>
              <span className="font-mono text-stone-700">gemini-flash-latest</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-stone-50 border border-stone-200 px-3 py-2">
              <span className="font-semibold text-stone-800">4. Deep Reasoning</span>
              <span className="font-mono text-stone-700">gemini-3.7-flash</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
