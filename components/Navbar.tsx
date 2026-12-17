'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Briefcase,
  Layers,
  Bookmark,
  Bell,
  Plus,
  Menu,
  X,
  User,
  ChevronDown,
  LogOut,
  Search,
  Keyboard,
  Users,
  MessageSquare,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const {
    role,
    toggleRole,
    savedGigIds,
    savedJobIds,
    unreadNotifsCount,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    openPostModal,
    setIsCommandPaletteOpen,
    setIsProfileDrawerOpen,
    setIsJobAlertModalOpen,
    setIsShortcutsModalOpen,
    setIsPersonaModalOpen,
    isAuthenticated,
    currentUser,
    logout,
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMarketplaceDropdownOpen, setIsMarketplaceDropdownOpen] = useState(false);

  const totalSaved = savedGigIds.length + savedJobIds.length;

  const isMarketplaceActive =
    pathname === '/marketplace' || pathname === '/jobs' || pathname === '/gigs';

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-100 shadow-[0_1px_6px_rgba(15,23,42,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Brand Mark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-white font-bold text-sm tracking-tight">
              B
            </div>
            <span className="text-base font-bold tracking-tight text-zinc-900">
              BusyBoxes
            </span>
          </Link>

          {/* Center Navigation: Strictly Marketplace (Jobs + Gigs), Dashboard, Messages */}
          <nav className="hidden md:flex items-center gap-7 h-full">
            <div
              className="relative h-full flex items-center"
              onMouseEnter={() => setIsMarketplaceDropdownOpen(true)}
              onMouseLeave={() => setIsMarketplaceDropdownOpen(false)}
            >
              <Link
                href="/marketplace"
                onClick={() => setIsMarketplaceDropdownOpen(false)}
                className={`h-full flex items-center gap-1 text-[13px] font-medium border-b-2 transition-colors ${
                  isMarketplaceActive
                    ? 'border-[#2563eb] text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <span>Marketplace</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    isMarketplaceDropdownOpen ? 'rotate-180 text-zinc-800' : 'text-zinc-400'
                  }`}
                />
              </Link>

              {isMarketplaceDropdownOpen && (
                <div className="absolute left-0 top-full pt-1 w-64 z-50">
                  <div className="rounded-xl bg-white border border-slate-200/90 shadow-lg p-1.5 space-y-0.5">
                    <Link
                      href="/marketplace"
                      onClick={() => setIsMarketplaceDropdownOpen(false)}
                      className={`block px-3 py-2 rounded-lg transition-colors ${
                        pathname === '/marketplace'
                          ? 'bg-blue-50/70 text-[#2563eb]'
                          : 'hover:bg-slate-50 text-zinc-800'
                      }`}
                    >
                      <span className="text-[13px] font-semibold block">All Marketplace</span>
                      <span className="text-[11px] text-zinc-500 block mt-0.5">
                        Jobs and freelance services together
                      </span>
                    </Link>

                    <div className="my-1 border-t border-slate-100" />

                    <Link
                      href="/jobs"
                      onClick={() => setIsMarketplaceDropdownOpen(false)}
                      className={`block px-3 py-2 rounded-lg transition-colors ${
                        pathname === '/jobs'
                          ? 'bg-blue-50/70 text-[#2563eb]'
                          : 'hover:bg-slate-50 text-zinc-800'
                      }`}
                    >
                      <span className="text-[13px] font-semibold block">Career Jobs</span>
                      <span className="text-[11px] text-zinc-500 block mt-0.5">
                        Full-time &amp; contract positions
                      </span>
                    </Link>

                    <Link
                      href="/gigs"
                      onClick={() => setIsMarketplaceDropdownOpen(false)}
                      className={`block px-3 py-2 rounded-lg transition-colors ${
                        pathname === '/gigs'
                          ? 'bg-blue-50/70 text-[#2563eb]'
                          : 'hover:bg-slate-50 text-zinc-800'
                      }`}
                    >
                      <span className="text-[13px] font-semibold block">Freelance Gigs</span>
                      <span className="text-[11px] text-zinc-500 block mt-0.5">
                        Fixed-scope packages with escrow
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/dashboard"
              className={`h-full flex items-center text-[13px] font-medium border-b-2 transition-colors ${
                pathname === '/dashboard'
                  ? 'border-[#2563eb] text-zinc-900 font-semibold'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Dashboard
            </Link>

            <Link
              href="/messages"
              className={`h-full flex items-center text-[13px] font-medium border-b-2 transition-colors ${
                pathname === '/messages'
                  ? 'border-[#2563eb] text-zinc-900 font-semibold'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              Messages
            </Link>
          </nav>

          {/* Right Controls: Post Opportunity + Icon Buttons + Avatar */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => openPostModal()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#2563eb] hover:bg-[#1d4ed8] transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post an opportunity</span>
            </button>

            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-slate-300 flex items-center justify-center transition-colors"
              title="Search (⌘K)"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/saved"
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-slate-300 flex items-center justify-center transition-colors relative"
              title="Saved items"
            >
              <Bookmark className="w-4 h-4" />
              {totalSaved > 0 && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#f97316]" />
              )}
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen((prev) => !prev)}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-slate-300 flex items-center justify-center transition-colors relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl p-3.5 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <span className="font-semibold text-xs text-zinc-900">
                      Notifications {unreadNotifsCount > 0 ? `(${unreadNotifsCount})` : ''}
                    </span>
                    {unreadNotifsCount > 0 && (
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="text-[11px] text-[#2563eb] hover:underline font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto mt-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-6 text-center">No notifications</p>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationAsRead(notif.id)}
                          className={`py-2.5 px-2 flex items-start gap-2.5 rounded-lg cursor-pointer transition-colors ${
                            notif.read ? 'opacity-65 hover:bg-slate-50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="p-1.5 rounded-lg bg-slate-100 text-zinc-600 shrink-0 mt-0.5">
                            {notif.type === 'order' ? (
                              <Layers className="w-3.5 h-3.5" />
                            ) : notif.type === 'application' ? (
                              <Briefcase className="w-3.5 h-3.5" />
                            ) : (
                              <Bell className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-zinc-900 truncate">{notif.title}</p>
                            <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">{notif.message}</p>
                            <span className="text-[10px] text-zinc-400 mt-1 block">{notif.time}</span>
                          </div>
                          {!notif.read && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb] shrink-0 mt-1.5" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/messages"
              className="hidden sm:flex w-8 h-8 rounded-lg border border-slate-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-slate-300 items-center justify-center transition-colors"
              title="Messages"
            >
              <MessageSquare className="w-4 h-4" />
            </Link>

            {/* User Avatar */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 rounded-full p-0.5 border border-slate-200 hover:border-slate-300 transition-colors"
                  title={currentUser?.name || 'Account menu'}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                    alt={currentUser?.name || 'User'}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-semibold text-zinc-900">{currentUser?.name}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{currentUser?.email}</p>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsPersonaModalOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50 text-left transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Switch account</span>
                        </span>
                        <span className="text-[10px] text-zinc-400 font-medium">Demo</span>
                      </button>

                      <Link
                        href="/dashboard"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                      >
                        <Briefcase className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Dashboard</span>
                      </Link>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsProfileDrawerOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50 text-left"
                      >
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Profile &amp; resume</span>
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsJobAlertModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50 text-left"
                      >
                        <Bell className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Job alerts</span>
                      </button>

                      <Link
                        href="/saved"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Saved items ({totalSaved})</span>
                      </Link>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setIsShortcutsModalOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50 text-left"
                      >
                        <span className="flex items-center gap-2">
                          <Keyboard className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Shortcuts</span>
                        </span>
                        <kbd className="text-[10px] px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-zinc-500">
                          ?
                        </kbd>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                Sign in
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-zinc-600 hover:text-zinc-900 hover:bg-slate-100"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-5 space-y-3">
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-zinc-400 px-2 block">Marketplace</span>
            <Link
              href="/marketplace"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-zinc-800 hover:bg-slate-50"
            >
              All Opportunities
            </Link>
            <Link
              href="/jobs"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-zinc-800 hover:bg-slate-50"
            >
              Career Jobs
            </Link>
            <Link
              href="/gigs"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-zinc-800 hover:bg-slate-50"
            >
              Freelance Gigs
            </Link>
          </div>

          <div className="border-t border-slate-100 pt-2 space-y-1">
            <Link
              href="/dashboard"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-zinc-800 hover:bg-slate-50"
            >
              Dashboard
            </Link>
            <Link
              href="/messages"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-zinc-800 hover:bg-slate-50"
            >
              Messages
            </Link>
            <Link
              href="/saved"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-2.5 py-1.5 rounded-lg text-sm font-medium text-zinc-800 hover:bg-slate-50"
            >
              Saved ({totalSaved})
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                openPostModal();
              }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[#2563eb] hover:bg-[#1d4ed8]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post an opportunity</span>
            </button>

            <div className="flex items-center justify-between px-2 py-1.5 text-xs text-zinc-500">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsPersonaModalOpen(true);
                }}
                className="font-medium text-zinc-700 hover:underline"
              >
                Switch demo account
              </button>
              <button onClick={toggleRole} className="font-medium text-zinc-700 hover:underline">
                Mode: {role === 'freelancer' ? 'Candidate' : 'Recruiter'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
