'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import PageShell from '@/components/layout/PageShell';
import SearchBar from '@/components/layout/SearchBar';
import ListingCard, { ListingCardSkeleton, ListingGrid } from '@/components/listings/ListingCard';
import FilterModal from '@/components/filters/FilterModal';
import EmptyState from '@/components/common/EmptyState';
import Icon from '@/components/common/Icon';
import { useListings } from '@/lib/hooks/useListings';
import { useBookmarks } from '@/lib/hooks/useBookmarks';
import { filterListings, countActiveFilters, DEFAULT_FILTERS } from '@/lib/utils';
import type { FilterState, Quarter } from '@/lib/types';

const STORAGE_KEY = 'ucsubla-filters';

type QuickFilter = {
  id: string;
  label: string;
  icon?: string;
  isOn: (f: FilterState) => boolean;
  toggle: (f: FilterState) => FilterState;
};

const quarterChip = (q: Quarter, label: string): QuickFilter => ({
  id: q,
  label,
  isOn: (f) => f.quarters.includes(q),
  toggle: (f) => ({
    ...f,
    quarters: f.quarters.includes(q) ? f.quarters.filter((x) => x !== q) : [...f.quarters, q],
  }),
});

const quickFilters: QuickFilter[] = [
  {
    id: 'verified',
    label: 'Verified Bruins',
    icon: 'checkmark.seal.fill',
    isOn: (f) => f.verifiedOnly,
    toggle: (f) => ({ ...f, verifiedOnly: !f.verifiedOnly }),
  },
  quarterChip('winter', 'Winter'),
  quarterChip('spring', 'Spring'),
  quarterChip('summer', 'Summer'),
  quarterChip('fall', 'Fall'),
  {
    id: 'under1500',
    label: 'Under $1,500',
    isOn: (f) => f.maxRent <= 1500,
    toggle: (f) => ({ ...f, maxRent: f.maxRent <= 1500 ? 4000 : 1500 }),
  },
  {
    id: 'single',
    label: 'Single room',
    isOn: (f) => f.roomTypes.length === 1 && f.roomTypes[0] === 'single',
    toggle: (f) => ({ ...f, roomTypes: f.roomTypes.length === 1 && f.roomTypes[0] === 'single' ? [] : ['single'] }),
  },
  {
    id: 'privatebath',
    label: 'Private bath',
    isOn: (f) => f.bathroomTypes.length === 1 && f.bathroomTypes[0] === 'private',
    toggle: (f) => ({
      ...f,
      bathroomTypes: f.bathroomTypes.length === 1 && f.bathroomTypes[0] === 'private' ? [] : ['private'],
    }),
  },
  {
    id: 'walk',
    label: 'Walk to campus',
    isOn: (f) => f.maxDistance <= 1,
    toggle: (f) => ({ ...f, maxDistance: f.maxDistance <= 1 ? 4 : 1 }),
  },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  // All filtering happens client-side so the filter sheet can show a live count.
  const { listings, loading, error } = useListings({ search: searchQuery });
  const { bookmarkedIds, toggleBookmark } = useBookmarks();

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setFilters({ ...DEFAULT_FILTERS, ...JSON.parse(saved) });
      } catch {}
    }
  }, []);

  const applyFilters = useCallback((next: FilterState) => {
    setFilters(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const openFilters = useCallback(() => setIsFilterOpen(true), []);
  const closeFilters = useCallback(() => setIsFilterOpen(false), []);

  const displayed = filterListings(listings, filters);
  const activeCount = countActiveFilters(filters);

  const search = {
    value: searchQuery,
    onChange: setSearchQuery,
    onFilterClick: openFilters,
    activeFilterCount: activeCount,
  };

  return (
    <PageShell search={search}>
      {/* Mobile search */}
      <div className="page pt-4 md:hidden">
        <SearchBar {...search} />
      </div>

      {/* Quick filters */}
      <div className="sticky top-16 z-30 border-b border-line bg-white/95 backdrop-blur-md md:top-[72px]">
        <div className="page">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-3 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
            {quickFilters.map((q) => {
              const on = q.isOn(filters);
              return (
                <button
                  key={q.id}
                  onClick={() => applyFilters(q.toggle(filters))}
                  className={`chip h-9 shrink-0 ${on ? 'chip-active' : ''}`}
                  aria-pressed={on}
                >
                  {q.icon && <Icon name={q.icon} size={15} />}
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="page pt-6 md:pt-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="title-lg">
              {searchQuery ? (
                <>Results for “{searchQuery}”</>
              ) : (
                'Subleases near UCLA'
              )}
            </h1>
            <p className="mt-1 text-[15px] text-ink-subtle">
              {loading
                ? 'Loading places…'
                : `${displayed.length} ${displayed.length === 1 ? 'place' : 'places'} from fellow Bruins · newest first`}
            </p>
          </div>
          {activeCount > 0 && (
            <button
              onClick={() => applyFilters(DEFAULT_FILTERS)}
              className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-ink underline underline-offset-4 hover:bg-surface"
            >
              Clear {activeCount} {activeCount === 1 ? 'filter' : 'filters'}
            </button>
          )}
        </div>

        {loading ? (
          <ListingGrid>
            {Array.from({ length: 8 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </ListingGrid>
        ) : error ? (
          <EmptyState
            icon="info"
            title="We couldn’t load listings"
            body="Check your connection and try again in a moment."
            action={
              <button onClick={() => window.location.reload()} className="btn-secondary">
                Try again
              </button>
            }
          />
        ) : displayed.length > 0 ? (
          <ListingGrid>
            {displayed.map((listing, i) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                priority={i < 4}
                isBookmarked={bookmarkedIds.includes(listing.id)}
                onBookmarkToggle={toggleBookmark}
              />
            ))}
          </ListingGrid>
        ) : (
          <EmptyState
            icon="search"
            title="No exact matches"
            body={
              listings.length > 0
                ? 'Try removing a filter or widening your price and distance range.'
                : 'Nothing has been posted yet. Be the first to list a place.'
            }
            action={
              listings.length > 0 ? (
                <button onClick={() => applyFilters(DEFAULT_FILTERS)} className="btn-secondary">
                  Clear all filters
                </button>
              ) : (
                <Link href="/listing/new" className="btn-primary">
                  List your place
                </Link>
              )
            }
          />
        )}

        {/* Lister CTA */}
        {!loading && displayed.length > 0 && (
          <section className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl bg-surface px-6 py-8 sm:flex-row sm:items-center sm:px-10">
            <div>
              <h2 className="title">Leaving for the quarter?</h2>
              <p className="mt-1 max-w-md text-[15px] text-ink-subtle">
                List your room in a few minutes and hear straight from Bruins looking for a place.
              </p>
            </div>
            <Link href="/listing/new" className="btn-primary btn-lg shrink-0">
              List your place
            </Link>
          </section>
        )}
      </div>

      <FilterModal
        isOpen={isFilterOpen}
        onClose={closeFilters}
        filters={filters}
        onApply={applyFilters}
        listings={listings}
        resultCount={displayed.length}
      />
    </PageShell>
  );
}
