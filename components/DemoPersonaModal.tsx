'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { X, Check, ArrowRight } from 'lucide-react';
import { DemoPersona } from '@/types';

export const DemoPersonaModal: React.FC = () => {
  const router = useRouter();
  const {
    isPersonaModalOpen,
    setIsPersonaModalOpen,
    demoPersonas,
    activePersonaId,
    loginAsPersona,
  } = useApp();

  if (!isPersonaModalOpen) return null;

  const handleSelect = async (persona: DemoPersona) => {
    await loginAsPersona(persona.id);
    setIsPersonaModalOpen(false);
    router.push(persona.defaultPath);
  };

  return (
    <div
      onClick={() => setIsPersonaModalOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white rounded-xl border border-zinc-200 shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">Switch demo account</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Select a workspace persona to preview different roles
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPersonaModalOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {demoPersonas.map((persona) => {
            const isActive = activePersonaId === persona.id;
            return (
              <div
                key={persona.id}
                onClick={() => handleSelect(persona)}
                className={`p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between space-y-3 ${
                  isActive
                    ? 'border-zinc-900 bg-zinc-50'
                    : 'border-zinc-200 hover:border-zinc-300 bg-white'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={persona.avatar}
                        alt={persona.name}
                        className="w-9 h-9 rounded-full object-cover border border-zinc-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-semibold text-zinc-900 truncate">
                            {persona.name}
                          </h3>
                          {isActive && <Check className="w-3.5 h-3.5 text-zinc-900 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-zinc-500 truncate">{persona.title}</p>
                      </div>
                    </div>

                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 shrink-0">
                      {persona.personaType}
                    </span>
                  </div>

                  <p className="text-[11px] text-zinc-600 font-medium">{persona.statsBadge}</p>

                  <ul className="space-y-1 text-[11px] text-zinc-500">
                    {persona.demoHighlights.slice(0, 2).map((hl, idx) => (
                      <li key={idx} className="truncate">
                        · {hl}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-zinc-400">{persona.location}</span>
                  <span className="font-medium text-zinc-900 inline-flex items-center gap-1">
                    {isActive ? 'Active' : 'Use account'}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-500 flex items-center justify-between">
          <span>Your applications, orders, and bookmarks remain synced.</span>
          <button
            type="button"
            onClick={() => {
              setIsPersonaModalOpen(false);
              router.push('/login');
            }}
            className="text-[#0a66c2] font-medium hover:underline"
          >
            Sign in options
          </button>
        </div>
      </div>
    </div>
  );
};
