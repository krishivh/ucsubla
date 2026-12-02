'use client';

import { useState } from 'react';
import Link from 'next/link';
import Icon from '@/components/common/Icon';
import EmptyState from '@/components/common/EmptyState';
import PageShell from '@/components/layout/PageShell';
import { useListings } from '@/lib/hooks/useListings';
import { formatPrice, formatDateRange } from '@/lib/utils';

export default function MyListingsPage() {
  const { listings, loading, deleteListing } = useListings({ myOnly: true });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this listing? This can’t be undone.')) return;
    try {
      await deleteListing(id);
      showToast('Listing deleted');
    } catch {
      showToast('Failed to delete listing');
    }
  };

  return (
    <PageShell>
      {toast && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white shadow-float animate-fade-in">
          {toast}
        </div>
      )}

      <div className="page-narrow pt-8 md:max-w-3xl md:pt-12">
        <Link href="/profile" className="-ml-2 mb-4 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink hover:bg-surface">
          <Icon name="arrow.left" size={16} />
          Profile
        </Link>
        <div className="flex items-end justify-between gap-4">
          <h1 className="display">My listings</h1>
          {listings.length > 0 && (
            <Link href="/listing/new" className="btn-primary btn-sm rounded-full px-4">
              <Icon name="plus" size={16} />
              New
            </Link>
          )}
        </div>

        <div className="mt-8">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="h-24 w-32 shrink-0 rounded-xl skeleton" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-3/4 rounded skeleton" />
                    <div className="h-3.5 w-1/2 rounded skeleton" />
                    <div className="h-3.5 w-1/3 rounded skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              icon="house"
              title="You haven’t listed anything yet"
              body="Leaving for a quarter? Post your room and Bruins will message you directly."
              action={
                <Link href="/listing/new" className="btn-primary">
                  List your place
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {listings.map((listing) => (
                <li key={listing.id} className="flex items-center gap-4 py-4">
                  <Link href={`/listing/${listing.id}`} className="shrink-0">
                    {listing.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={listing.images[0]} alt="" className="h-20 w-28 rounded-xl object-cover sm:h-24 sm:w-32" />
                    ) : (
                      <div className="flex h-20 w-28 items-center justify-center rounded-xl bg-surface sm:h-24 sm:w-32">
                        <Icon name="house" size={24} className="text-ink-faint" />
                      </div>
                    )}
                  </Link>
                  <Link href={`/listing/${listing.id}`} className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-ink">{listing.title}</p>
                    <p className="truncate text-sm text-ink-subtle">{listing.address}</p>
                    <p className="mt-1 text-sm text-ink-muted">
                      <span className="font-semibold text-ink">{formatPrice(listing.price)}</span>/mo ·{' '}
                      {formatDateRange(listing.moveInDate, listing.moveOutDate)}
                    </p>
                  </Link>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link href={`/listing/edit/${listing.id}`} className="icon-btn" aria-label={`Edit ${listing.title}`}>
                      <Icon name="pencil" size={18} />
                    </Link>
                    <button
                      onClick={() => handleDelete(listing.id)}
                      className="icon-btn hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${listing.title}`}
                    >
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageShell>
  );
}
