'use client';

import { useState, useEffect } from 'react';
import Icon from '../common/Icon';
import RangeSlider from './RangeSlider';
import ToggleSwitch from './ToggleSwitch';
import ChipGroup from './ChipGroup';
import { quarterToDates } from '@/lib/quarterDates';
import { formatPrice, filterListings, DEFAULT_FILTERS } from '@/lib/utils';
import type { FilterState, Listing, Quarter, RoomType, BathroomType, RoommatePreference } from '@/lib/types';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (filters: FilterState) => void;
  /** All listings currently loaded — used to show a live result count for the draft filters. */
  listings?: Listing[];
  resultCount: number;
}

const quarterOptions = [
  { value: 'spring', label: 'Spring 2026' },
  { value: 'summer', label: 'Summer 2026' },
  { value: 'fall', label: 'Fall 2026' },
  { value: 'winter', label: 'Winter 2027' },
];

const roomTypeOptions = [
  { value: 'single', label: 'Single', icon: <Icon name="person" size={16} /> },
  { value: 'double', label: 'Double', icon: <Icon name="person.2" size={16} /> },
  { value: 'triple+', label: 'Triple+', icon: <Icon name="person.3" size={16} /> },
];

const bathroomOptions = [
  { value: 'private', label: 'Private' },
  { value: 'shared', label: 'Shared' },
];

const roommateOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'coed', label: 'Co-ed' },
];

const amenityGroups: { label: string; items: { key: string; label: string; icon: string }[] }[] = [
  {
    label: 'Essentials',
    items: [
      { key: 'furnished', label: 'Furnished', icon: 'sofa' },
      { key: 'internet', label: 'Internet', icon: 'wifi' },
      { key: 'ac', label: 'AC', icon: 'ac' },
    ],
  },
  {
    label: 'Appliances',
    items: [
      { key: 'fridge', label: 'Fridge', icon: 'fridge' },
      { key: 'microwave', label: 'Microwave', icon: 'microwave' },
      { key: 'dishwasher', label: 'Dishwasher', icon: 'dishwasher' },
      { key: 'laundryInUnit', label: 'In-unit laundry', icon: 'laundry' },
      { key: 'laundryOnSite', label: 'On-site laundry', icon: 'laundry' },
    ],
  },
  {
    label: 'Building',
    items: [
      { key: 'fitnessCenter', label: 'Fitness center', icon: 'fitness' },
      { key: 'pool', label: 'Pool', icon: 'pool' },
      { key: 'hotTub', label: 'Hot tub / spa', icon: 'bath' },
    ],
  },
  {
    label: 'Parking',
    items: [
      { key: 'covered', label: 'Covered', icon: 'car' },
      { key: 'garage', label: 'Garage', icon: 'car' },
    ],
  },
  {
    label: 'Accessibility',
    items: [
      { key: 'accessible', label: 'Wheelchair accessible', icon: 'accessible' },
      { key: 'groundFloor', label: 'Ground floor', icon: 'building' },
    ],
  },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-7 first:pt-2">
      <h3 className="mb-5 text-lg font-semibold tracking-[-0.01em] text-ink">{title}</h3>
      {children}
    </section>
  );
}

export default function FilterModal({
  isOpen,
  onClose,
  filters: initialFilters,
  onApply,
  listings,
  resultCount,
}: FilterModalProps) {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const draftCount = listings ? filterListings(listings, filters).length : resultCount;

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const toggleAmenity = (key: string) => {
    setFilters((prev) => ({
      ...prev,
      amenities: { ...prev.amenities, [key]: !prev.amenities[key as keyof typeof prev.amenities] },
    }));
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 animate-overlay md:items-center md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="filters-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full flex-col bg-white animate-slideUp md:h-auto md:max-h-[88vh] md:max-w-[680px] md:rounded-3xl md:shadow-float"
      >
        {/* Header */}
        <div className="safe-top relative flex h-16 shrink-0 items-center justify-center border-b border-line px-4">
          <button onClick={onClose} className="icon-btn absolute left-3" aria-label="Close filters">
            <Icon name="xmark" size={20} />
          </button>
          <h2 id="filters-title" className="text-base font-semibold text-ink">
            Filters
          </h2>
        </div>

        {/* Body */}
        <div className="flex-1 divide-y divide-line overflow-y-auto px-6 md:px-8">
          <Section title="Trust">
            <ToggleSwitch
              checked={filters.verifiedOnly}
              onChange={(checked) => setFilters({ ...filters, verifiedOnly: checked })}
              label="Verified Bruins only"
              description="Listers who confirmed a UCLA email"
              icon={<Icon name="checkmark.seal.fill" size={20} className="text-brand" />}
            />
          </Section>

          <Section title="When">
            <ChipGroup
              options={quarterOptions}
              selected={filters.quarters}
              onChange={(quarters) => {
                const typedQuarters = quarters as Quarter[];
                const newlyAdded = typedQuarters.find((q) => !filters.quarters.includes(q));
                let moveIn = filters.moveInDate;
                let moveOut = filters.moveOutDate;
                if (newlyAdded) {
                  const dates = quarterToDates(newlyAdded);
                  if (dates) {
                    moveIn = moveIn || dates.moveIn;
                    moveOut = dates.moveOut;
                  }
                }
                if (typedQuarters.length === 0) {
                  moveIn = null;
                  moveOut = null;
                }
                setFilters({ ...filters, quarters: typedQuarters, moveInDate: moveIn, moveOutDate: moveOut });
              }}
            />
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="f-move-in" className="mb-1.5 block text-xs font-semibold text-ink-subtle">
                  Move in
                </label>
                <input
                  id="f-move-in"
                  type="date"
                  value={filters.moveInDate || ''}
                  onChange={(e) => setFilters({ ...filters, moveInDate: e.target.value || null })}
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="f-move-out" className="mb-1.5 block text-xs font-semibold text-ink-subtle">
                  Move out
                </label>
                <input
                  id="f-move-out"
                  type="date"
                  value={filters.moveOutDate || ''}
                  onChange={(e) => setFilters({ ...filters, moveOutDate: e.target.value || null })}
                  className="input"
                />
              </div>
            </div>
          </Section>

          <Section title="Price & distance">
            <div className="space-y-8">
              <RangeSlider
                min={600}
                max={4000}
                step={50}
                value={filters.maxRent}
                onChange={(maxRent) => setFilters({ ...filters, maxRent })}
                formatValue={(v) => (v >= 4000 ? 'Any price' : `Up to ${formatPrice(v)}/mo`)}
                label="Monthly rent"
                minLabel="$600"
                maxLabel="$4,000+"
              />
              <RangeSlider
                min={0.1}
                max={4}
                step={0.1}
                value={filters.maxDistance}
                onChange={(maxDistance) => setFilters({ ...filters, maxDistance })}
                formatValue={(v) => (v >= 4 ? 'Any distance' : `Within ${v.toFixed(1)} mi`)}
                label="Distance from campus"
                minLabel="0.1 mi"
                maxLabel="4 mi"
              />
            </div>
          </Section>

          <Section title="Room">
            <div className="space-y-6">
              <ChipGroup
                label="Room type"
                options={roomTypeOptions}
                selected={filters.roomTypes}
                onChange={(roomTypes) => setFilters({ ...filters, roomTypes: roomTypes as RoomType[] })}
              />
              <ChipGroup
                label="Bathroom"
                options={bathroomOptions}
                selected={filters.bathroomTypes}
                onChange={(bathroomTypes) => setFilters({ ...filters, bathroomTypes: bathroomTypes as BathroomType[] })}
              />
              <ChipGroup
                label="Roommates"
                options={roommateOptions}
                selected={filters.roommatePreferences}
                onChange={(roommatePreferences) =>
                  setFilters({ ...filters, roommatePreferences: roommatePreferences as RoommatePreference[] })
                }
              />
            </div>
          </Section>

          <Section title="Amenities">
            <div className="space-y-6">
              {amenityGroups.map((group) => (
                <div key={group.label}>
                  <p className="label">{group.label}</p>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((option) => {
                      const on = !!filters.amenities[option.key as keyof typeof filters.amenities];
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => toggleAmenity(option.key)}
                          className={`chip ${on ? 'chip-active' : ''}`}
                          aria-pressed={on}
                        >
                          <Icon name={option.icon} size={16} />
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line bg-white px-6 py-4 pb-safe md:rounded-b-3xl md:px-8 md:pb-4">
          <button
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="rounded-lg px-2 py-2 text-[15px] font-semibold text-ink underline underline-offset-4 hover:bg-surface"
          >
            Clear all
          </button>
          <button onClick={handleApply} className="btn-dark btn-lg min-w-[180px]">
            Show {draftCount} {draftCount === 1 ? 'place' : 'places'}
          </button>
        </div>
      </div>
    </div>
  );
}
