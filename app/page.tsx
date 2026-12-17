'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/mockData';
import { JobCard } from '@/components/JobCard';
import { GigCard } from '@/components/GigCard';
import {
  Search,
  ArrowRight,
  Plus,
  Code,
  Cpu,
  Palette,
  Smartphone,
  Cloud,
  Video,
  TrendingUp,
  FileText,
  Star,
  Flame,
  Building2,
} from 'lucide-react';

const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Code,
  Cpu,
  Palette,
  Smartphone,
  Cloud,
  Video,
  TrendingUp,
  FileText,
};

const HIRING_PARTNERS = [
  { name: 'HyperScale AI', roles: 4 },
  { name: 'Vercel Labs', roles: 3 },
  { name: 'Pinecone Systems', roles: 2 },
  { name: 'Sidebench', roles: 5 },
  { name: 'Raycast Studio', roles: 2 },
  { name: 'Toro Digital', roles: 3 },
];

const TESTIMONIALS = [
  {
    quote:
      'We partnered with BusyBoxes to fill two founding engineering seats and hire a design systems specialist in under ten days. Transparent salary bands cut our screening time in half.',
    author: 'Philipp S.',
    role: 'VP Engineering, HyperScale AI',
  },
  {
    quote:
      'Having both full-time candidate pipelines and fixed-scope freelance gigs under one roof changed how our product team ships. Every milestone escrow release was seamless.',
    author: 'Richard B.',
    role: 'Founder & CEO, Pinecone Agency',
  },
  {
    quote:
      'Within 48 hours of listing my Next.js architecture gig, I had three funded client briefs in my queue. The structured 3-tier packages eliminate endless scope negotiation.',
    author: 'Elena R.',
    role: 'Principal Engineer & Top-Rated Seller',
  },
  {
    quote:
      'BusyBoxes is the first platform where recruiter status updates actually reflect reality. Watching my application move from screening to technical interview in real time gave me confidence.',
    author: 'Jay W.',
    role: 'Staff Frontend Architect',
  },
  {
    quote:
      'Exporting our shortlisted candidate pipeline straight to CSV and scheduling technical calls inside the same workspace saved our hiring managers hours every week.',
    author: 'Sarah J.',
    role: 'Head of Talent, Sidebench',
  },
  {
    quote:
      'We hired a mobile engineering specialist for an urgent launch sprint via escrow gigs, then converted two full-time team members through the career board. Unmatched quality.',
    author: 'Orkhan A.',
    role: 'CTO, Toro Digital',
  },
];

export const POPULAR_TAGS = [
  'Next.js 16',
  'AI Agents',
  'Design Systems',
  'TypeScript',
  'Kubernetes',
];

export default function Home() {
  const router = useRouter();
  const { jobs, gigs, openPostModal, setSelectedJob, setSelectedGig } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<'jobs' | 'gigs'>('jobs');
  const [activeFeedTab, setActiveFeedTab] = useState<'jobs' | 'gigs'>('jobs');
  const [heroSpotlightTab, setHeroSpotlightTab] = useState<'roles' | 'gigs'>('roles');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push(searchScope === 'jobs' ? '/jobs' : '/gigs');
      return;
    }
    router.push(`/${searchScope}?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="bg-[#f4f6fa] pb-20">
      {/* ================================================================= */}
      {/* 1. SPLIT HERO + LIVE SPOTLIGHT DECK                               */}
      {/* ================================================================= */}
      <section className="bg-white border-b border-slate-200/80 pt-10 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Editorial Headline + Search Dock */}
          <div className="lg:col-span-7 space-y-5">
            <h1 className="text-3xl sm:text-5xl text-zinc-900 tracking-[-0.03em] leading-[1.1] font-light">
              Where top builders <br className="hidden sm:block" />
              <span className="font-bold">land roles &amp; ship work.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-500 max-w-xl leading-relaxed">
              Full-time engineering and design roles with upfront salary ranges, paired with fixed-scope freelance deliverables backed by milestone escrow.
            </p>

            {/* Search Dock */}
            <form
              onSubmit={handleSearch}
              className="p-1.5 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 shadow-[0_6px_20px_-6px_rgba(15,23,42,0.08)] focus-within:border-[#2563eb] transition-colors max-w-2xl"
            >
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs shrink-0">
                <button
                  type="button"
                  onClick={() => setSearchScope('jobs')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    searchScope === 'jobs'
                      ? 'bg-white text-zinc-900 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  Career Jobs
                </button>
                <button
                  type="button"
                  onClick={() => setSearchScope('gigs')}
                  className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
                    searchScope === 'gigs'
                      ? 'bg-white text-zinc-900 shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  Freelance Gigs
                </button>
              </div>

              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    searchScope === 'jobs'
                      ? 'Search role, stack, or company...'
                      : 'Search fixed-price deliverables...'
                  }
                  className="w-full pl-3 pr-9 py-2 text-sm text-zinc-900 placeholder-zinc-400 bg-transparent focus:outline-none"
                />
                <Search className="w-4 h-4 text-[#f97316] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="submit"
                className="px-5 py-2 rounded-lg font-semibold text-xs sm:text-sm text-white bg-[#2563eb] hover:bg-[#1d4ed8] transition-colors shrink-0"
              >
                Explore
              </button>
            </form>

            {/* Trending Tags */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-zinc-400 font-medium mr-1">Trending:</span>
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => router.push(`/marketplace?q=${encodeURIComponent(tag)}`)}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-[#2563eb] text-zinc-700 font-medium transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Primary Actions */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openPostModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post an opportunity</span>
              </button>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold text-zinc-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Dark Interactive Spotlight Deck */}
          <div className="lg:col-span-5">
            <div className="bg-zinc-950 text-white rounded-xl p-5 shadow-xl border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#f97316]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Featured Now
                  </span>
                </div>

                <div className="inline-flex rounded-lg bg-zinc-900 p-0.5 border border-zinc-800 text-[11px] font-semibold">
                  {(
                    [
                      { id: 'roles', label: 'Hot Roles' },
                      { id: 'gigs', label: 'Top Gigs' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setHeroSpotlightTab(t.id)}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        heroSpotlightTab === t.id
                          ? 'bg-[#2563eb] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {heroSpotlightTab === 'roles' ? (
                <div className="space-y-2.5">
                  {jobs.slice(0, 3).map((job) => (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className="p-3 rounded-lg bg-zinc-900/90 hover:bg-zinc-800/90 border border-zinc-800 hover:border-zinc-700 cursor-pointer transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={job.companyLogo}
                          alt={job.company}
                          className="w-9 h-9 rounded-lg object-cover shrink-0 border border-zinc-700"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xs sm:text-[13px] font-semibold text-white truncate">
                            {job.title}
                          </h3>
                          <p className="text-[11px] text-zinc-400 truncate">
                            {job.company} · {job.workLocation}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-xs font-bold text-[#ff8a3d] block">
                          ${(job.salaryMin / 1000).toFixed(0)}k–${(job.salaryMax / 1000).toFixed(0)}k
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {job.applicantsCount} applied
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {gigs.slice(0, 3).map((gig) => (
                    <div
                      key={gig.id}
                      onClick={() => setSelectedGig(gig)}
                      className="p-3 rounded-lg bg-zinc-900/90 hover:bg-zinc-800/90 border border-zinc-800 hover:border-zinc-700 cursor-pointer transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={gig.thumbnail}
                          alt={gig.title}
                          className="w-11 h-9 rounded-lg object-cover shrink-0 border border-zinc-700"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xs font-semibold text-white truncate">
                            {gig.title}
                          </h3>
                          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 mt-0.5">
                            <span>{gig.sellerName}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                              <Star className="w-3 h-3 fill-current" />
                              {gig.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-xs font-bold text-emerald-400 block">
                          ${gig.startingPrice}
                        </span>
                        <span className="text-[10px] text-zinc-500">{gig.deliveryDays}d</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-4 text-zinc-400 tabular-nums">
                  <span>
                    <strong className="text-white">{jobs.length}</strong> active roles
                  </span>
                  <span>
                    <strong className="text-white">{gigs.length}</strong> turnkey gigs
                  </span>
                </div>
                <Link
                  href="/marketplace"
                  className="text-[#60a5fa] hover:text-white font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <span>Marketplace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. ACTIVE HIRING PARTNERS BAR                                     */}
      {/* ================================================================= */}
      <section className="bg-white border-b border-slate-200/70 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 shrink-0">
            Teams hiring this week
          </span>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {HIRING_PARTNERS.map((partner) => (
              <button
                key={partner.name}
                type="button"
                onClick={() => router.push(`/marketplace?q=${encodeURIComponent(partner.name)}`)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200/80 hover:border-[#2563eb] bg-slate-50/70 hover:bg-blue-50/50 transition-colors text-left"
              >
                <Building2 className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#2563eb]" />
                <span className="text-xs font-semibold text-zinc-800 group-hover:text-[#2563eb]">
                  {partner.name}
                </span>
                <span className="text-[10px] font-semibold text-zinc-400 tabular-nums">
                  {partner.roles}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {/* ================================================================= */}
        {/* 3. DISCIPLINE EXPLORER                                            */}
        {/* ================================================================= */}
        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
                Explore by discipline
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                Jump into specialized engineering, AI, design, and cloud roles or services.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="text-xs font-semibold text-[#2563eb] hover:underline inline-flex items-center gap-1"
            >
              <span>All categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            {CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICON_MAP[cat.iconName] || Code;
              return (
                <Link
                  key={cat.id}
                  href={`/marketplace?category=${cat.id}`}
                  className="group bg-white rounded-xl border border-slate-200/80 p-4 shadow-[0_1px_4px_rgba(15,23,42,0.03)] hover:border-[#2563eb]/50 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-slate-50 group-hover:bg-[#2563eb] text-zinc-700 group-hover:text-white flex items-center justify-center transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-300 group-hover:text-[#2563eb] group-hover:translate-x-0.5 transition-all" />
                  </div>

                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-zinc-900 group-hover:text-[#2563eb] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                      {cat.jobsCount} jobs · {cat.gigsCount.toLocaleString()} gigs
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. DUAL MARKETPLACE FEED (Jobs + Gigs)                            */}
        {/* ================================================================= */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveFeedTab('jobs')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  activeFeedTab === 'jobs'
                    ? 'bg-[#2563eb] text-white'
                    : 'bg-white text-zinc-600 border border-slate-200 hover:text-zinc-900'
                }`}
              >
                Career Openings ({jobs.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveFeedTab('gigs')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                  activeFeedTab === 'gigs'
                    ? 'bg-[#f97316] text-white'
                    : 'bg-white text-zinc-600 border border-slate-200 hover:text-zinc-900'
                }`}
              >
                Freelance Gigs ({gigs.length})
              </button>
            </div>

            <Link
              href={activeFeedTab === 'jobs' ? '/jobs' : '/gigs'}
              className="text-xs font-semibold text-[#2563eb] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse full {activeFeedTab === 'jobs' ? 'job board' : 'gigs catalog'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activeFeedTab === 'jobs' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.slice(0, 4).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gigs.slice(0, 6).map((gig) => (
                <GigCard key={gig.id} gig={gig} />
              ))}
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* 5. "BUILT WITH TRUST. BACKED BY RESULTS." TESTIMONIAL GRID        */}
        {/* ================================================================= */}
        <section className="space-y-6 pt-2">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl text-zinc-900 tracking-tight font-light leading-tight">
              Built with <strong className="font-bold">Trust.</strong>
              <br />
              Backed by <strong className="font-bold">Results.</strong>
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_8px_rgba(15,23,42,0.03)] overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200/70">
            {TESTIMONIALS.map((item, idx) => (
              <div
                key={idx}
                className={`p-6 flex flex-col justify-between space-y-5 ${
                  idx >= 3 ? 'md:border-t md:border-slate-200/70' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <span className="text-2xl font-serif leading-none text-zinc-900 block select-none">
                    “
                  </span>
                  <p className="text-xs sm:text-[13px] text-zinc-600 leading-relaxed">
                    {item.quote}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-zinc-900">{item.author}</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
