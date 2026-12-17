'use client';

import React, { useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/mockData';
import { JobCard } from '@/components/JobCard';
import { GigCard } from '@/components/GigCard';
import {
  Search,
  ArrowRight,
  Plus,
  SlidersHorizontal,
  X,
  Flame,
  Clock,
  Star,
} from 'lucide-react';

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const { jobs, gigs, openPostModal, setSelectedJob, setSelectedGig } = useApp();

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [viewFilter, setViewFilter] = useState<'all' | 'jobs' | 'gigs'>('all');
  const [showFilterPanel, setShowFilterPanel] = useState(true);

  const [selectedWorkLocations, setSelectedWorkLocations] = useState<string[]>([]);
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [minSalary, setMinSalary] = useState<number>(60000);
  const [fastDeliveryOnly, setFastDeliveryOnly] = useState(false);

  const toggleFilter = (list: string[], val: string, setter: (next: string[]) => void) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedWorkLocations([]);
    setSelectedJobTypes([]);
    setSelectedLevels([]);
    setMinSalary(60000);
    setFastDeliveryOnly(false);
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (selectedCategory !== 'all' && job.category !== selectedCategory) return false;
      if (selectedWorkLocations.length > 0 && !selectedWorkLocations.includes(job.workLocation)) {
        return false;
      }
      if (selectedJobTypes.length > 0 && !selectedJobTypes.includes(job.type)) return false;
      if (selectedLevels.length > 0 && !selectedLevels.includes(job.experienceLevel)) return false;
      if (job.salaryMax < minSalary) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = job.title.toLowerCase().includes(q);
        const matchesCompany = job.company.toLowerCase().includes(q);
        const matchesTags = job.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesCompany && !matchesTags) return false;
      }
      return true;
    });
  }, [
    jobs,
    selectedCategory,
    selectedWorkLocations,
    selectedJobTypes,
    selectedLevels,
    minSalary,
    searchQuery,
  ]);

  const filteredGigs = useMemo(() => {
    return gigs.filter((gig) => {
      if (selectedCategory !== 'all' && gig.category !== selectedCategory) return false;
      if (fastDeliveryOnly && gig.deliveryDays > 3) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = gig.title.toLowerCase().includes(q);
        const matchesSeller = gig.sellerName?.toLowerCase().includes(q) || false;
        const matchesTags = gig.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesSeller && !matchesTags) return false;
      }
      return true;
    });
  }, [gigs, selectedCategory, fastDeliveryOnly, searchQuery]);

  const totalCount =
    viewFilter === 'jobs'
      ? filteredJobs.length
      : viewFilter === 'gigs'
      ? filteredGigs.length
      : filteredJobs.length + filteredGigs.length;

  const featuredJob = jobs[0];
  const featuredGig = gigs[0];

  return (
    <div className="min-h-screen bg-[#f4f6fa] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Curated Weekly Spotlight Banner */}
        <div className="bg-zinc-950 text-white rounded-xl p-5 border border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-5 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ff8a3d]">
              <Flame className="w-3.5 h-3.5" />
              <span>This Week on BusyBoxes</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-light tracking-tight leading-snug">
              Curated <strong className="font-bold">high-impact roles</strong> &amp;{' '}
              <strong className="font-bold">ready-to-ship gigs.</strong>
            </h1>
            <p className="text-xs text-zinc-400">
              Filter by salary, location, and delivery speed — or publish an opportunity directly.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {featuredJob && (
              <div
                onClick={() => setSelectedJob(featuredJob)}
                className="p-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-800 cursor-pointer transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-[#60a5fa] font-semibold">
                    Featured Role
                  </span>
                  <span className="text-[#ff8a3d] font-bold tabular-nums">
                    ${(featuredJob.salaryMin / 1000).toFixed(0)}k–${(featuredJob.salaryMax / 1000).toFixed(0)}k
                  </span>
                </div>
                <h3 className="text-xs font-bold text-white truncate">{featuredJob.title}</h3>
                <p className="text-[11px] text-zinc-400 truncate">
                  {featuredJob.company} · {featuredJob.workLocation}
                </p>
              </div>
            )}

            {featuredGig && (
              <div
                onClick={() => setSelectedGig(featuredGig)}
                className="p-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800/90 border border-zinc-800 cursor-pointer transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-[#ff8a3d] font-semibold">
                    Featured Gig
                  </span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    From ${featuredGig.startingPrice}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-white truncate">{featuredGig.title}</h3>
                <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                  <span>{featuredGig.sellerName}</span>
                  <span>·</span>
                  <Star className="w-3 h-3 text-amber-400 fill-current" />
                  <span>{featuredGig.rating.toFixed(1)}</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar + Filter Button + Post Opportunity */}
        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="relative flex-1 bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jobs, companies, skills, or freelance deliverables..."
              className="w-full pl-4 pr-10 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 bg-transparent rounded-xl focus:outline-none"
            />
            <Search className="w-4 h-4 text-[#f97316] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFilterPanel((prev) => !prev)}
              className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                showFilterPanel
                  ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]'
                  : 'bg-white text-zinc-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
            </button>

            <button
              onClick={() => openPostModal()}
              className="px-3.5 py-2.5 rounded-lg text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Post an opportunity</span>
            </button>
          </div>
        </div>

        {/* Scope Toggle + Quick Filters + Categories */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg bg-white p-1 border border-slate-200/80 text-xs font-medium">
              <button
                onClick={() => setViewFilter('all')}
                className={`px-3 py-1 rounded-md transition-colors tabular-nums ${
                  viewFilter === 'all'
                    ? 'bg-[#2563eb] text-white font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                All ({filteredJobs.length + filteredGigs.length})
              </button>
              <button
                onClick={() => setViewFilter('jobs')}
                className={`px-3 py-1 rounded-md transition-colors tabular-nums ${
                  viewFilter === 'jobs'
                    ? 'bg-[#2563eb] text-white font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Jobs ({filteredJobs.length})
              </button>
              <button
                onClick={() => setViewFilter('gigs')}
                className={`px-3 py-1 rounded-md transition-colors tabular-nums ${
                  viewFilter === 'gigs'
                    ? 'bg-[#2563eb] text-white font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Gigs ({filteredGigs.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() =>
                  toggleFilter(selectedWorkLocations, 'Remote', setSelectedWorkLocations)
                }
                className={`px-2.5 py-1 rounded-md font-medium transition-colors border ${
                  selectedWorkLocations.includes('Remote')
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-white border-slate-200 text-zinc-600 hover:border-slate-300'
                }`}
              >
                Remote Only
              </button>
              <button
                type="button"
                onClick={() => setMinSalary(minSalary >= 150000 ? 60000 : 150000)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors border ${
                  minSalary >= 150000
                    ? 'bg-blue-50 border-blue-200 text-[#2563eb]'
                    : 'bg-white border-slate-200 text-zinc-600 hover:border-slate-300'
                }`}
              >
                $150k+ Roles
              </button>
              <button
                type="button"
                onClick={() => setFastDeliveryOnly((p) => !p)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors border inline-flex items-center gap-1 ${
                  fastDeliveryOnly
                    ? 'bg-orange-50 border-orange-200 text-[#ea580c]'
                    : 'bg-white border-slate-200 text-zinc-600 hover:border-slate-300'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>Fast ≤3d Gigs</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white border border-slate-200 text-zinc-600 hover:text-zinc-900'
              }`}
            >
              All categories
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-zinc-900 text-white'
                    : 'bg-white border border-slate-200 text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content + Right Filter Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={`${showFilterPanel ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-8`}>
            <div className="flex items-baseline justify-between px-1">
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight">
                {searchQuery.trim() ? `“${searchQuery.trim()}” Results` : 'Marketplace Feed'}
              </h2>
              <span className="text-xs text-zinc-500">
                Showing <strong className="text-[#f97316] tabular-nums">{totalCount}</strong>{' '}
                opportunities
              </span>
            </div>

            {(viewFilter === 'all' || viewFilter === 'jobs') && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-zinc-900">Career Jobs</h3>
                  <Link
                    href="/jobs"
                    className="text-xs font-semibold text-[#2563eb] hover:underline flex items-center gap-1"
                  >
                    <span>Full job board</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {filteredJobs.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-slate-200/80 text-xs text-zinc-500">
                    No career jobs match your active filters.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {(viewFilter === 'all' ? filteredJobs.slice(0, 5) : filteredJobs).map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {(viewFilter === 'all' || viewFilter === 'gigs') && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-zinc-900">Freelance Gigs</h3>
                  <Link
                    href="/gigs"
                    className="text-xs font-semibold text-[#2563eb] hover:underline flex items-center gap-1"
                  >
                    <span>Browse all gigs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {filteredGigs.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-slate-200/80 text-xs text-zinc-500">
                    No freelance gigs match your active filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(viewFilter === 'all' ? filteredGigs.slice(0, 6) : filteredGigs).map(
                      (gig) => (
                        <GigCard key={gig.id} gig={gig} />
                      )
                    )}
                  </div>
                )}
              </section>
            )}
          </div>

          {showFilterPanel && (
            <aside className="lg:col-span-3">
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-zinc-900">Filter</h2>
                  <button
                    onClick={resetFilters}
                    className="p-1 rounded-md text-zinc-400 hover:text-zinc-800 hover:bg-slate-50"
                    title="Reset filters"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-zinc-800 block">Job Location</span>
                  <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 grid grid-cols-2 gap-2">
                    {(['Remote', 'Hybrid', 'On-site'] as const).map((loc) => (
                      <label
                        key={loc}
                        className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedWorkLocations.includes(loc)}
                          onChange={() =>
                            toggleFilter(selectedWorkLocations, loc, setSelectedWorkLocations)
                          }
                          className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563eb]"
                        />
                        <span>{loc}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-zinc-800 block">Job Type</span>
                  <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 grid grid-cols-2 gap-2">
                    {(['Full-Time', 'Contract', 'Part-Time'] as const).map((t) => (
                      <label
                        key={t}
                        className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedJobTypes.includes(t)}
                          onChange={() => toggleFilter(selectedJobTypes, t, setSelectedJobTypes)}
                          className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563eb]"
                        />
                        <span>{t}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-zinc-800 block">Seniority level</span>
                  <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 space-y-2">
                    {(['Entry', 'Mid-Level', 'Senior', 'Lead'] as const).map((lvl) => (
                      <label
                        key={lvl}
                        className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedLevels.includes(lvl)}
                          onChange={() => toggleFilter(selectedLevels, lvl, setSelectedLevels)}
                          className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563eb]"
                        />
                        <span>{lvl}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-800">Minimum Salary</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-zinc-800 font-semibold tabular-nums text-[11px]">
                      ${(minSalary / 1000).toFixed(0)}k/yr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={60000}
                    max={220000}
                    step={10000}
                    value={minSalary}
                    onChange={(e) => setMinSalary(Number(e.target.value))}
                    className="w-full accent-[#2563eb] cursor-pointer"
                  />
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2563eb]" />
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}
