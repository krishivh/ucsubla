'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '../common/Icon';
import { formatPrice, formatDateRange } from '@/lib/utils';
import { roomTypeLabel, bathroomLabel } from '@/lib/listingLabels';
import type { Listing } from '@/lib/types';

interface ListingCardProps {
  listing: Listing;
  isBookmarked: boolean;
  onBookmarkToggle: (listingId: string) => void;
  priority?: boolean;
}

export default function ListingCard({ listing, isBookmarked, onBookmarkToggle, priority = false }: ListingCardProps) {
  const [imageError, setImageError] = useState(false);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onBookmarkToggle(listing.id);
  };

  return (
    <Link href={`/listing/${listing.id}`} className="group block focus-visible:ring-offset-4 rounded-2xl">
      {/* Photo */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
        {!imageError && listing.images[0] ? (
          <Image
            src={listing.images[0]}
            alt={listing.title}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon name="house" size={40} className="text-ink-faint" strokeWidth={1.5} />
          </div>
        )}

        {listing.verifiedUCLA && (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
            <Icon name="checkmark.seal.fill" size={14} className="text-brand" strokeWidth={2.25} />
            Verified Bruin
          </div>
        )}

        <button
          onClick={handleBookmarkClick}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95"
          aria-label={isBookmarked ? 'Remove from saved' : 'Save listing'}
          aria-pressed={isBookmarked}
        >
          <Icon
            name="heart"
            size={24}
            strokeWidth={2}
            className={`drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] ${
              isBookmarked ? 'fill-[#E5484D] text-[#E5484D]' : 'fill-black/25 text-white'
            }`}
          />
        </button>

        {listing.images.length > 1 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
            <Icon name="photos" size={12} />
            {listing.images.length}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="mt-3 space-y-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-[15px] font-semibold text-ink">{listing.address}</h3>
          <span className="shrink-0 text-[13px] text-ink-subtle">{Number(listing.distanceFromCampus).toFixed(1)} mi</span>
        </div>
        <p className="truncate text-[14px] text-ink-subtle">{listing.title}</p>
        <p className="truncate text-[14px] text-ink-subtle">
          {roomTypeLabel(listing.roomType)} · {bathroomLabel(listing.bathroomType)}
        </p>
        <p className="text-[14px] text-ink-subtle">{formatDateRange(listing.moveInDate, listing.moveOutDate)}</p>
        <p className="pt-1 text-[15px] text-ink">
          <span className="font-semibold">{formatPrice(listing.price)}</span>
          <span className="text-ink-muted"> / month</span>
        </p>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-[4/3] rounded-2xl skeleton" />
      <div className="mt-3 space-y-2">
        <div className="h-4 w-3/4 rounded skeleton" />
        <div className="h-3.5 w-1/2 rounded skeleton" />
        <div className="h-3.5 w-1/3 rounded skeleton" />
        <div className="h-4 w-1/4 rounded skeleton" />
      </div>
    </div>
  );
}

export function ListingGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
  );
}
