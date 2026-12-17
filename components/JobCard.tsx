'use client';

import React from 'react';
import { Job } from '@/types';
import { useApp } from '@/context/AppContext';
import { Bookmark, Building } from 'lucide-react';

interface JobCardProps {
  job: Job;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const { setSelectedJob, isJobSaved, toggleSaveJob, openApplyModal } = useApp();
  const saved = isJobSaved(job.id);

  const handleSaveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleSaveJob(job.id);
  };

  const formatSalary = (amount: number) => {
    return `$${(amount / 1000).toFixed(0)}k`;
  };

  return (
    <div
      onClick={() => setSelectedJob(job)}
      className="pro-card p-5 cursor-pointer space-y-3.5"
    >
      {/* Top Row: Logo + Title/Company/Time + Bookmark */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-lg border border-slate-200/80 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
            {job.companyLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={job.companyLogo}
                alt={job.company}
                className="w-full h-full object-cover"
              />
            ) : (
              <Building className="w-5 h-5 text-zinc-400" />
            )}
          </div>

          <div className="min-w-0 space-y-0.5">
            <h3 className="text-[15px] font-bold text-zinc-900 hover:text-[#2563eb] transition-colors leading-snug truncate">
              {job.title}
            </h3>
            <p className="text-xs text-zinc-400 truncate">
              <span className="font-medium text-zinc-600">{job.company}</span> · Posted {job.postedDate}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          className={`p-1.5 rounded-lg transition-colors shrink-0 ${
            saved
              ? 'text-rose-500 hover:bg-rose-50'
              : 'text-zinc-300 hover:text-zinc-600 hover:bg-slate-50'
          }`}
          title={saved ? 'Remove bookmark' : 'Bookmark job'}
        >
          <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Description */}
      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
        {job.description}
      </p>

      {/* Bottom Row: Compact Tags + Salary + Apply */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600">
            {job.experienceLevel}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600">
            {job.type}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600">
            {job.workLocation}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-auto">
          <div className="text-right tabular-nums">
            <span className="text-sm font-bold text-zinc-900">
              {formatSalary(job.salaryMin)}–{formatSalary(job.salaryMax)}
            </span>
            <span className="text-[11px] text-zinc-400 ml-0.5">/year</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              openApplyModal(job);
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#2563eb] hover:bg-[#1d4ed8] transition-colors"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
