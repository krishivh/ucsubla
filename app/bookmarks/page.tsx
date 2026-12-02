'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import PageShell from '@/components/layout/PageShell';
import ListingCard, { ListingCardSkeleton, ListingGrid } from '@/components/listings/ListingCard';
import EmptyState from '@/components/common/EmptyState';
import { useBookmarks } from '@/lib/hooks/useBookmarks';
import { useAuth } from '@/lib/hooks/useAuth';
import type { Listing } from '@/lib/types';

export default function BookmarksPage() {
  const { supabaseUser } = useAuth();
  const { bookmarkedIds, loading: bmLoading, toggleBookmark } = useBookmarks();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bmLoading) return;
    if (bookmarkedIds.length === 0) {
      setListings([]);
      setLoading(false);
      return;
    }

    Promise.all(
      bookmarkedIds.map((id) =>
        fetch(`/api/listings/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => data?.listing ?? null)
      )
    )
      .then((results) => setListings(results.filter(Boolean) as Listing[]))
      .finally(() => setLoading(false));
  }, [bookmarkedIds, bmLoading]);

  return (
    <PageShell>
      <div className="page pt-8 md:pt-12">
        <h1 className="display">Saved</h1>
        <p className="mt-2 text-[15px] text-ink-subtle">
          {loading ? 'Loading…' : `${listings.length} ${listings.length === 1 ? 'place' : 'places'} you’re keeping an eye on`}
        </p>

        <div className="mt-8">
          {loading ? (
            <ListingGrid>
              {[1, 2, 3, 4].map((i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </ListingGrid>
          ) : listings.length > 0 ? (
            <ListingGrid>
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isBookmarked={bookmarkedIds.includes(listing.id)}
                  onBookmarkToggle={supabaseUser ? toggleBookmark : () => {}}
                />
              ))}
            </ListingGrid>
          ) : (
            <EmptyState
              icon="heart"
              title="No saved places yet"
              body="Tap the heart on any listing to keep it here while you decide."
              action={
                <Link href="/" className="btn-primary">
                  Start exploring
                </Link>
              }
            />
          )}
        </div>
      </div>
    </PageShell>
  );
}
