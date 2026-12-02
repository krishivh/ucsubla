'use client';

import Icon from '../common/Icon';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onFilterClick: () => void;
  activeFilterCount?: number;
  size?: 'md' | 'lg';
}

export default function SearchBar({ value, onChange, onFilterClick, activeFilterCount = 0, size = 'md' }: SearchBarProps) {
  const h = size === 'lg' ? 'h-14' : 'h-12';
  return (
    <div
      className={`flex ${h} w-full items-center rounded-full border border-line bg-white pl-5 pr-1.5 shadow-card transition-shadow focus-within:shadow-float`}
    >
      <Icon name="search" size={18} className="shrink-0 text-ink" strokeWidth={2.25} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search streets — Kelton, Landfair…"
        aria-label="Search listings"
        className="min-w-0 flex-1 bg-transparent px-3 text-[15px] text-ink placeholder:text-ink-faint focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="icon-btn h-8 w-8 text-ink-subtle"
          aria-label="Clear search"
        >
          <Icon name="xmark" size={16} />
        </button>
      )}
      <button
        type="button"
        onClick={onFilterClick}
        className={`relative flex ${size === 'lg' ? 'h-11' : 'h-9'} items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
          activeFilterCount > 0 ? 'border-ink bg-ink text-white' : 'border-line text-ink hover:bg-surface'
        }`}
        aria-label={activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : 'Filters'}
      >
        <Icon name="slider.horizontal.3" size={16} strokeWidth={2.25} />
        <span className="hidden sm:inline">Filters</span>
        {activeFilterCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-ink">
            {activeFilterCount}
          </span>
        )}
      </button>
    </div>
  );
}
