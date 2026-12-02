'use client';

import Icon from '@/components/common/Icon';
import Logo from '@/components/layout/Logo';
import type { Amenities, ParkingType } from '@/lib/types';

/** Minimal header for focused flows (create / edit listing). */
export function FlowHeader({ title, onCancel }: { title: string; onCancel: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md safe-top">
      <div className="page flex h-16 items-center justify-between gap-4">
        <div className="hidden sm:block">
          <Logo />
        </div>
        <button onClick={onCancel} className="-ml-2 flex h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink hover:bg-surface sm:hidden">
          <Icon name="xmark" size={18} />
          Cancel
        </button>
        <p className="text-[15px] font-semibold text-ink sm:hidden">{title}</p>
        <button onClick={onCancel} className="btn-secondary btn-sm hidden rounded-full px-4 sm:inline-flex">
          Exit
        </button>
        <span className="w-[72px] sm:hidden" />
      </div>
    </header>
  );
}

export function FormSection({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-8 first:border-t-0 first:pt-0">
      <div className="mb-5">
        <h2 className="title">{title}</h2>
        {description && <p className="mt-1 text-[15px] text-ink-subtle">{description}</p>}
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

export function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id?: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-24">
      <label htmlFor={id ? `${id}-input` : undefined} className="label">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {error ? <p className="field-error">{error}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  return message ? <p className="field-error">{message}</p> : null;
}

const amenitySections: { label: string; items: { key: keyof Amenities; label: string; icon: string }[] }[] = [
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
      { key: 'balcony', label: 'Balcony / patio', icon: 'sun' },
    ],
  },
];

const parkingOptions: { value: ParkingType; label: string }[] = [
  { value: 'covered', label: 'Covered' },
  { value: 'garage', label: 'Garage' },
];

export function AmenityPicker({
  amenities,
  onToggle,
  onParkingChange,
}: {
  amenities: Amenities;
  onToggle: (key: keyof Amenities) => void;
  onParkingChange: (value: ParkingType | null) => void;
}) {
  return (
    <>
      {amenitySections.map((section) => (
        <div key={section.label}>
          <p className="label">{section.label}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {section.items.map((item) => {
              const on = !!amenities[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggle(item.key)}
                  aria-pressed={on}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                    on ? 'border-ink bg-surface text-ink ring-1 ring-ink' : 'border-line text-ink-muted hover:border-ink/40'
                  }`}
                >
                  <Icon name={item.icon} size={18} className={on ? 'text-ink' : 'text-ink-subtle'} strokeWidth={1.8} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div>
        <p className="label">Parking</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {parkingOptions.map((opt) => {
            const on = amenities.parking === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onParkingChange(on ? null : opt.value)}
                aria-pressed={on}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-colors ${
                  on ? 'border-ink bg-surface text-ink ring-1 ring-ink' : 'border-line text-ink-muted hover:border-ink/40'
                }`}
              >
                <Icon name="car" size={18} className={on ? 'text-ink' : 'text-ink-subtle'} strokeWidth={1.8} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

export function PhotoTile({ src, onRemove, badge, cover }: { src: string; onRemove: () => void; badge?: string; cover?: boolean }) {
  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover" />
      {(cover || badge) && (
        <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-ink shadow-sm">
          {cover ? 'Cover' : badge}
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition hover:scale-105"
        aria-label="Remove photo"
      >
        <Icon name="xmark" size={16} className="text-ink" />
      </button>
    </div>
  );
}

export function PhotoDropzone({
  count,
  max = 8,
  onFiles,
}: {
  count: number;
  max?: number;
  onFiles: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line text-center transition-colors hover:border-ink/40 hover:bg-surface">
      <input type="file" accept="image/*" multiple onChange={onFiles} className="sr-only" />
      <Icon name="photo.add" size={26} className="text-ink-muted" strokeWidth={1.7} />
      <span className="text-sm font-semibold text-ink">Add photos</span>
      <span className="text-xs text-ink-subtle">
        {count} of {max}
      </span>
    </label>
  );
}

export function FormFooter({
  children,
  note,
}: {
  children: React.ReactNode;
  note?: React.ReactNode;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-safe shadow-bar">
      <div className="page-narrow flex items-center justify-between gap-4 py-3 md:max-w-3xl">
        <div className="min-w-0 text-sm text-ink-subtle">{note}</div>
        <div className="flex shrink-0 items-center gap-3">{children}</div>
      </div>
    </div>
  );
}

