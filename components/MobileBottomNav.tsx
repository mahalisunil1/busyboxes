'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Store,
  Plus,
  MessageSquare,
  LayoutDashboard,
  Bookmark,
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { openPostModal, unreadNotifsCount, savedGigIds, savedJobIds } = useApp();

  const totalSaved = savedGigIds.length + savedJobIds.length;
  const isMarketplaceActive =
    pathname === '/marketplace' || pathname === '/jobs' || pathname === '/gigs';

  const navItems = [
    {
      label: 'Marketplace',
      href: '/marketplace',
      icon: Store,
      isActive: isMarketplaceActive,
    },
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      isActive: pathname === '/dashboard',
    },
    {
      label: 'Post',
      action: () => openPostModal(),
      icon: Plus,
      isAction: true,
    },
    {
      label: 'Messages',
      href: '/messages',
      icon: MessageSquare,
      isActive: pathname === '/messages',
      badge: unreadNotifsCount > 0,
    },
    {
      label: 'Saved',
      href: '/saved',
      icon: Bookmark,
      isActive: pathname === '/saved',
      badge: totalSaved > 0,
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-t border-zinc-200 pb-safe">
      <div className="flex items-center justify-around h-14 px-2">
        {navItems.map((item, idx) => {
          const Icon = item.icon;

          if (item.isAction) {
            return (
              <button
                key={idx}
                onClick={item.action}
                className="flex flex-col items-center justify-center text-zinc-600 hover:text-zinc-900 transition-colors"
                title="Post an opportunity"
              >
                <div className="p-1.5 rounded-lg bg-zinc-900 text-white">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-medium text-zinc-700 mt-0.5">Post</span>
              </button>
            );
          }

          return (
            <Link
              key={idx}
              href={item.href!}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative ${
                item.isActive ? 'text-zinc-900 font-semibold' : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <div className="relative">
                <Icon className="w-4 h-4" />
                {item.badge && (
                  <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-rose-600" />
                )}
              </div>
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
