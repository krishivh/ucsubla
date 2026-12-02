'use client';

import { useState } from 'react';
import { formatTimestamp } from '@/lib/utils';
import type { Review } from '@/lib/types';

interface ReviewCardProps {
  review: Review;
}

const sourceMeta: Record<Review['source'], { label: string; color: string; letter: string }> = {
  reddit: { label: 'Reddit', color: '#FF4500', letter: 'r/' },
  yelp: { label: 'Yelp', color: '#D32323', letter: 'Y' },
  bruinwalk: { label: 'Bruinwalk', color: '#2774AE', letter: 'B' },
};

export default function ReviewCard({ review }: ReviewCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxLength = 160;
  const shouldTruncate = review.text.length > maxLength;
  const displayText = isExpanded || !shouldTruncate ? review.text : `${review.text.substring(0, maxLength).trimEnd()}…`;
  const meta = sourceMeta[review.source] ?? sourceMeta.bruinwalk;

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center gap-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ background: meta.color }}
          aria-hidden="true"
        >
          {meta.letter}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{review.sourceName || meta.label}</p>
          <p className="text-[13px] text-ink-subtle">{formatTimestamp(review.timestamp)}</p>
        </div>
      </div>

      <p className="text-[15px] leading-6 text-ink-muted">{displayText}</p>

      <div className="mt-3 flex items-center gap-4">
        {shouldTruncate && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm font-semibold text-ink underline underline-offset-4"
          >
            {isExpanded ? 'Show less' : 'Read more'}
          </button>
        )}
        <a
          href={review.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-ink-subtle underline-offset-4 hover:text-ink hover:underline"
        >
          View on {meta.label} ↗
        </a>
      </div>
    </div>
  );
}
