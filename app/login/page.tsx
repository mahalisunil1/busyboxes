'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  isFirebaseClientConfigured,
  signInWithGoogleAndGetToken,
  signInWithEmailAndGetToken,
  registerWithEmailAndGetToken,
} from '@/lib/firebase/client';
import { Lock, Mail, User, ArrowRight, Building, Check, AlertCircle } from 'lucide-react';
import { DemoPersona } from '@/types';

function GoogleLogo() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';

  const { login, loginAsPersona, demoPersonas, activePersonaId, showToast } = useApp();

  const [authTab, setAuthTab] = useState<'signin' | 'demo'>('signin');
  const [formMode, setFormMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<'freelancer' | 'employer'>('freelancer');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const exchangeFirebaseToken = async (
    idToken: string,
    fallbackName?: string,
    fallbackEmail?: string
  ) => {
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idToken,
        accountType: selectedRole,
        companyName: selectedRole === 'employer' && companyName.trim() ? companyName.trim() : undefined,
      }),
    });

    const data = (await res.json()) as {
      error?: string;
      user?: { name?: string; email?: string };
    };

    if (!res.ok) {
      throw new Error(data.error || 'Failed to create server session.');
    }

    login(
      data.user?.email || fallbackEmail || email,
      data.user?.name || fallbackName || fullName,
      selectedRole
    );
    router.push(nextPath);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    if (!isFirebaseClientConfigured()) {
      setErrorMsg(
        'Firebase keys are not set in .env yet. Copy .env.example to .env and add your NEXT_PUBLIC_FIREBASE_* and FIREBASE_* credentials, or use a Demo account below.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signInWithGoogleAndGetToken();
      await exchangeFirebaseToken(result.idToken, result.name, result.email);
      showToast('Signed in with Google.', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isFirebaseClientConfigured()) {
      setErrorMsg(
        'Firebase keys are not set in .env yet. Add NEXT_PUBLIC_FIREBASE_* and FIREBASE_* to enable real email auth, or switch to Demo accounts.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const idToken =
        formMode === 'register'
          ? await registerWithEmailAndGetToken(email, password, fullName)
          : await signInWithEmailAndGetToken(email, password);

      await exchangeFirebaseToken(idToken, fullName, email);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLaunchPersona = async (persona: DemoPersona) => {
    await loginAsPersona(persona.id);
    router.push(persona.defaultPath);
  };

  return (
    <div className="min-h-[calc(100vh-120px)] py-12 px-4 sm:px-6 lg:px-8 bg-[#f4f6fa]">
      <div className="max-w-3xl mx-auto space-y-7">
        <div className="text-center space-y-1.5">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-zinc-900 flex items-center justify-center text-white font-bold text-xs">
              B
            </div>
            <span className="text-base font-semibold tracking-tight text-zinc-900">
              BusyBoxes
            </span>
          </Link>
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">
            Sign in to your workspace
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Continue with Google, use email &amp; password, or preview a seeded demo persona.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="inline-flex p-0.5 bg-zinc-200/70 rounded-lg border border-zinc-200 text-xs font-medium">
            <button
              type="button"
              onClick={() => setAuthTab('signin')}
              className={`px-4 py-1.5 rounded-md transition-colors ${
                authTab === 'signin'
                  ? 'bg-white text-zinc-900 shadow-2xs font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Google &amp; Email
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('demo')}
              className={`px-4 py-1.5 rounded-md transition-colors ${
                authTab === 'demo'
                  ? 'bg-white text-zinc-900 shadow-2xs font-semibold'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Demo accounts
            </button>
          </div>
        </div>

        {authTab === 'signin' && (
          <div className="max-w-md mx-auto bg-white p-6 sm:p-7 rounded-xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-5">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Account Type Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-700">Workspace role</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedRole('freelancer')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border font-medium transition-colors ${
                    selectedRole === 'freelancer'
                      ? 'border-[#2563eb] bg-blue-50/50 text-[#2563eb]'
                      : 'border-slate-200 text-zinc-600 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Candidate / Seller</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('employer')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border font-medium transition-colors ${
                    selectedRole === 'employer'
                      ? 'border-[#2563eb] bg-blue-50/50 text-[#2563eb]'
                      : 'border-slate-200 text-zinc-600 hover:bg-slate-50'
                  }`}
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Recruiter / Client</span>
                </button>
              </div>
            </div>

            {/* Continue with Google (Firebase Auth) */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-zinc-800 transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              <GoogleLogo />
              <span>{isSubmitting ? 'Connecting...' : 'Continue with Google'}</span>
            </button>

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[11px] text-zinc-400 uppercase tracking-wider">
                or email
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs font-medium">
              <button
                type="button"
                onClick={() => setFormMode('signin')}
                className={`py-1.5 rounded-md transition-colors ${
                  formMode === 'signin'
                    ? 'bg-white text-zinc-900 shadow-2xs font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setFormMode('register')}
                className={`py-1.5 rounded-md transition-colors ${
                  formMode === 'register'
                    ? 'bg-white text-zinc-900 shadow-2xs font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {formMode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Full name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jordan Hayes"
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg text-zinc-900 focus:outline-none focus:border-[#2563eb]"
                    />
                  </div>
                </div>
              )}

              {selectedRole === 'employer' && formMode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Company / Team name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Engineering"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-zinc-900 focus:outline-none focus:border-[#2563eb]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg text-zinc-900 focus:outline-none focus:border-[#2563eb]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg text-zinc-900 focus:outline-none focus:border-[#2563eb]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-lg font-semibold text-sm text-white bg-zinc-900 hover:bg-zinc-800 transition-colors disabled:opacity-60"
              >
                {formMode === 'signin' ? 'Sign in with email' : 'Create account'}
              </button>
            </form>
          </div>
        )}

        {authTab === 'demo' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demoPersonas.map((persona) => {
              const isCurrent = activePersonaId === persona.id;
              return (
                <div
                  key={persona.id}
                  onClick={() => handleLaunchPersona(persona)}
                  className={`bg-white p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                    isCurrent
                      ? 'border-[#2563eb] ring-1 ring-[#2563eb]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={persona.avatar}
                          alt={persona.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-semibold text-zinc-900">
                              {persona.name}
                            </h3>
                            {isCurrent && <Check className="w-3.5 h-3.5 text-[#2563eb]" />}
                          </div>
                          <p className="text-xs text-zinc-500 line-clamp-1">{persona.title}</p>
                        </div>
                      </div>

                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-700 shrink-0">
                        {persona.personaType}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-zinc-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/70 flex items-center justify-between">
                      <span>{persona.statsBadge}</span>
                      <span className="text-[11px] text-zinc-400">{persona.company}</span>
                    </div>

                    <ul className="space-y-1 text-xs text-zinc-600">
                      {persona.demoHighlights.map((hl, idx) => (
                        <li key={idx} className="truncate">
                          · {hl}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-zinc-400">{persona.location}</span>
                    <span className="font-semibold text-zinc-900 inline-flex items-center gap-1">
                      {isCurrent ? 'Continue' : 'Sign in'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2563eb]" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
