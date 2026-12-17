'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';

export const Footer: React.FC = () => {
  const { setIsShortcutsModalOpen, setIsCommandPaletteOpen } = useApp();
  return (
    <footer className="w-full border-t border-zinc-200 bg-white text-zinc-600 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-2.5">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-zinc-900 flex items-center justify-center text-white font-bold text-[10px]">
                BB
              </div>
              <span className="text-sm font-semibold tracking-tight text-zinc-900">BusyBoxes</span>
            </Link>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Career roles and fixed-scope freelance work in one workspace.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-900 mb-3">Marketplace</h4>
            <ul className="space-y-2 text-xs text-zinc-500">
              <li>
                <Link href="/marketplace" className="hover:text-zinc-900 transition-colors">
                  All Opportunities
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-zinc-900 transition-colors">
                  Career Jobs
                </Link>
              </li>
              <li>
                <Link href="/gigs" className="hover:text-zinc-900 transition-colors">
                  Freelance Gigs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-900 mb-3">Workspace</h4>
            <ul className="space-y-2 text-xs text-zinc-500">
              <li>
                <Link href="/dashboard" className="hover:text-zinc-900 transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/messages" className="hover:text-zinc-900 transition-colors">
                  Messages
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-zinc-900 transition-colors">
                  Saved Items
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-zinc-900 transition-colors">
                  Account Switcher
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-900 mb-3">Tools</h4>
            <ul className="space-y-2 text-xs text-zinc-500">
              <li>
                <button
                  onClick={() => setIsCommandPaletteOpen(true)}
                  className="hover:text-zinc-900 transition-colors"
                >
                  Quick search (⌘K)
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsShortcutsModalOpen(true)}
                  className="hover:text-zinc-900 transition-colors"
                >
                  Keyboard shortcuts (?)
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 mt-8 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
          <p>© 2026 BusyBoxes, Inc.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-zinc-600">Privacy</a>
            <a href="#" className="hover:text-zinc-600">Terms</a>
            <a href="#" className="hover:text-zinc-600">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
