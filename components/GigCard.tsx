'use client';

import React from 'react';
import { Gig } from '@/types';
import { useApp } from '@/context/AppContext';
import { Star, Clock, Heart } from 'lucide-react';

interface GigCardProps {
  gig: Gig;
}

export const GigCard: React.FC<GigCardProps> = ({ gig }) => {
  const { setSelectedGig, isGigSaved, toggleSaveGig } = useApp();
  const saved = isGigSaved(gig.id);

  const handleSaveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleSaveGig(gig.id);
  };

  return (
    <div
      onClick={() => setSelectedGig(gig)}
      className="pro-card cursor-pointer overflow-hidden flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-[16/9] w-full bg-zinc-100 overflow-hidden border-b border-zinc-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gig.thumbnail}
            alt={gig.title}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={handleSaveClick}
            className={`absolute top-2.5 right-2.5 p-1.5 rounded-lg border transition-colors ${
              saved
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white/95 border-zinc-200/80 text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gig.sellerAvatar}
              alt={gig.sellerName}
              className="w-6 h-6 rounded-full object-cover border border-zinc-200"
            />
            <div className="min-w-0 flex items-center gap-1.5">
              <span className="text-xs font-medium text-zinc-800 truncate">
                {gig.sellerName}
              </span>
              <span className="text-zinc-300">·</span>
              <span className="text-[11px] text-zinc-500 truncate">
                {gig.sellerTier}
              </span>
            </div>
          </div>

          <h3 className="text-[13px] font-semibold text-zinc-900 hover:text-[#0a66c2] line-clamp-2 leading-snug">
            {gig.title}
          </h3>

          <div className="flex flex-wrap gap-1">
            {gig.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-t border-zinc-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-medium text-zinc-800 tabular-nums">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
            {gig.rating.toFixed(1)}
            <span className="text-zinc-400 font-normal">({gig.reviewsCount})</span>
          </span>
          <span className="text-zinc-300">·</span>
          <span className="text-zinc-500 flex items-center gap-1 text-[11px] tabular-nums">
            <Clock className="w-3 h-3 text-zinc-400" />
            {gig.deliveryDays}d
          </span>
        </div>

        <div className="text-right tabular-nums">
          <span className="text-[11px] text-zinc-400 mr-1">From</span>
          <span className="text-sm font-semibold text-zinc-900">
            ${gig.startingPrice}
          </span>
        </div>
      </div>
    </div>
  );
};
