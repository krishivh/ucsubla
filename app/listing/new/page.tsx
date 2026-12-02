'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/common/Icon';
import ChipGroup from '@/components/filters/ChipGroup';
import RangeSlider from '@/components/filters/RangeSlider';
import { FlowHeader, FormSection, Field, FieldError, AmenityPicker, PhotoTile, PhotoDropzone, FormFooter } from '@/components/listing-form/FormParts';
import { useAuth } from '@/lib/hooks/useAuth';
import EmptyState from '@/components/common/EmptyState';
import PageShell from '@/components/layout/PageShell';
import { isUclaEmail } from '@/lib/emailRules';
import Link from 'next/link';
import { formatDateRange } from '@/lib/utils';
import { UCLA_QUARTERS, datestoQuarters, quarterToDates } from '@/lib/quarterDates';
import type { Listing, Quarter, RoomType, BathroomType, RoommatePreference, ParkingType, Amenities } from '@/lib/types';

export default function NewListingPage() {
  const { supabaseUser, loading } = useAuth();

  if (loading) return null;

  if (supabaseUser && !isUclaEmail(supabaseUser.email)) {
    return (
      <PageShell>
        <div className="page-narrow">
          <EmptyState
            icon="house"
            title="Listing is for UCLA students"
            body="To post a place, sign in with a @ucla.edu or @g.ucla.edu email. You can still message any lister."
            action={<Link href="/" className="btn-primary">Browse listings</Link>}
          />
        </div>
      </PageShell>
    );
  }

  return <CreateListingForm />;
}

function CreateListingForm() {
  const router = useRouter();
  const { supabaseUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    title: '',
    address: '',
    distanceFromCampus: 0.5,
    roomType: '' as RoomType | '',
    bathroomType: '' as BathroomType | '',
    roommatePreference: '' as RoommatePreference | '',
    moveInDate: '',
    moveOutDate: '',
    quarters: [] as Quarter[],
    price: '',
    images: [''],
    description: '',
    amenities: {
      furnished: false, internet: false, ac: false, fridge: false,
      microwave: false, dishwasher: false, laundryInUnit: false,
      laundryOnSite: false, balcony: false, parking: null as ParkingType | null,
      fitnessCenter: false, pool: false, hotTub: false, accessible: false, groundFloor: false,
    },
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);

  // When dates change → auto-select matching quarters
  const handleDateChange = (field: 'moveInDate' | 'moveOutDate', value: string) => {
    const newMoveIn = field === 'moveInDate' ? value : formData.moveInDate;
    const newMoveOut = field === 'moveOutDate' ? value : formData.moveOutDate;
    const autoQuarters = datestoQuarters(newMoveIn, newMoveOut) as Quarter[];
    setFormData(prev => ({
      ...prev,
      [field]: value,
      quarters: autoQuarters.length > 0 ? autoQuarters : prev.quarters,
    }));
  };

  // When quarter chip selected → auto-fill dates
  const handleQuarterChange = (selectedQuarters: string[]) => {
    const isValidQuarter = (q: string): q is Quarter =>
      ['fall', 'winter', 'spring', 'summer'].includes(q);
    const quarters = selectedQuarters.filter(isValidQuarter);

    // Find newly added quarter to drive date suggestion
    const newlyAdded = quarters.find(q => !formData.quarters.includes(q));
    let moveIn = formData.moveInDate;
    let moveOut = formData.moveOutDate;

    if (newlyAdded && (!formData.moveInDate || !formData.moveOutDate)) {
      const dates = quarterToDates(newlyAdded);
      if (dates) {
        moveIn = dates.moveIn;
        moveOut = dates.moveOut;
      }
    } else if (quarters.length === 1 && !formData.moveInDate) {
      const dates = quarterToDates(quarters[0]);
      if (dates) {
        moveIn = dates.moveIn;
        moveOut = dates.moveOut;
      }
    }

    setFormData(prev => ({ ...prev, quarters, moveInDate: moveIn, moveOutDate: moveOut }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles = Array.from(files);
    if (imageFiles.length + newFiles.length > 8) { alert('Maximum 8 images allowed'); return; }
    setImageFiles(prev => [...prev, ...newFiles]);
    const imageUrls = newFiles.map(file => URL.createObjectURL(file));
    setFormData(prev => ({ ...prev, images: [...prev.images.filter(Boolean), ...imageUrls] }));
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, images: newImages.length > 0 ? newImages : [''] }));
  };

  const toggleAmenity = (key: keyof Amenities) => {
    setFormData(prev => ({ ...prev, amenities: { ...prev.amenities, [key]: !prev.amenities[key] } }));
  };

  const isFormValid = () => !!(
    formData.title.trim() && formData.address.trim() && formData.roomType &&
    formData.bathroomType && formData.roommatePreference && formData.moveInDate &&
    formData.moveOutDate && formData.quarters.length > 0 && formData.price &&
    Number(formData.price) >= 100 && Number(formData.price) <= 10000 &&
    (imageFiles.length > 0 || formData.images.filter(Boolean).length > 0) &&
    formData.description.trim()
  );

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.roomType) newErrors.roomType = 'Room type is required';
    if (!formData.bathroomType) newErrors.bathroomType = 'Bathroom type is required';
    if (!formData.roommatePreference) newErrors.roommatePreference = 'Roommate preference is required';
    if (!formData.moveInDate) newErrors.moveInDate = 'Move-in date is required';
    if (!formData.moveOutDate) newErrors.moveOutDate = 'Move-out date is required';
    if (formData.quarters.length === 0) newErrors.quarters = 'Select at least one quarter';
    if (!formData.price || Number(formData.price) < 100 || Number(formData.price) > 10000)
      newErrors.price = 'Price must be between $100 and $10,000';
    if (imageFiles.length === 0 && !formData.images.filter(Boolean).length)
      newErrors.images = 'At least one image is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.moveInDate && formData.moveOutDate && formData.moveOutDate <= formData.moveInDate)
      newErrors.moveOutDate = 'Move-out date must be after move-in date';
    setErrors(newErrors);
    const firstError = Object.keys(newErrors)[0];
    if (firstError) {
      const el = document.getElementById(firstError);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (el?.querySelector('input, textarea, button') as HTMLElement | null)?.focus({ preventScroll: true });
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        const uploadResults = await Promise.all(
          imageFiles.map(async (file) => {
            const fd = new FormData();
            fd.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body: fd });
            if (res.ok) { const { url } = await res.json(); return url as string; }
            return null;
          })
        );
        imageUrls = uploadResults.filter(Boolean) as string[];
      }
      if (imageUrls.length === 0) imageUrls = formData.images.filter(Boolean);

      const payload = {
        title: formData.title, price: Number(formData.price), address: formData.address,
        distanceFromCampus: formData.distanceFromCampus, images: imageUrls,
        roomType: formData.roomType as RoomType, bathroomType: formData.bathroomType as BathroomType,
        moveInDate: formData.moveInDate, moveOutDate: formData.moveOutDate,
        quarter: formData.quarters, roommatePreference: formData.roommatePreference as RoommatePreference,
        amenities: formData.amenities, description: formData.description,
      };

      const res = await fetch('/api/listings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (!res.ok) { const { error } = await res.json(); throw new Error(error ?? 'Failed to publish'); }
      const { listing } = await res.json();
      router.push(`/listing/${listing.id}`);
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Failed to publish. Try again.' });
      setIsSubmitting(false);
    }
  };

  const quarterOptions = Object.entries(UCLA_QUARTERS).map(([value, q]) => ({
    value,
    label: q.label,
    hint: formatDateRange(q.moveIn, q.moveOut),
  }));
  const roomTypeOptions = [
    { value: 'single', label: 'Single', icon: <Icon name="person" size={16} /> },
    { value: 'double', label: 'Double', icon: <Icon name="person.2" size={16} /> },
    { value: 'triple+', label: 'Triple+', icon: <Icon name="person.3" size={16} /> },
  ];
  const bathroomOptions = [{ value: 'private', label: 'Private' }, { value: 'shared', label: 'Shared' }];
  const roommateOptions = [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'coed', label: 'Co-Ed' }];

  const photoCount = formData.images.filter(Boolean).length;

  return (
    <div className="min-h-[100dvh] bg-white pb-32">
      <FlowHeader title="New listing" onCancel={() => router.back()} />

      <div className="page-narrow pt-8 md:max-w-3xl md:pt-12">
        <div className="mb-10">
          <p className="eyebrow text-brand">List your place</p>
          <h1 className="display mt-2">Tell Bruins about your sublease</h1>
          <p className="mt-3 max-w-xl text-[16px] leading-7 text-ink-subtle">
            It takes about five minutes. Good photos and clear dates get the most messages.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <FormSection title="The basics" description="Where it is and what to call it.">
            <Field id="title" label="Listing title" required error={errors.title}
              hint="Lead with the room and the quarter — e.g. “Single in 3BR on Kelton, Summer 2026”.">
              <input id="title-input" type="text" value={formData.title}
                onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))}
                placeholder="Single room in Westwood — Summer 2026" maxLength={80} className="input" />
            </Field>
            <Field id="address" label="Street address" required error={errors.address}>
              <input id="address-input" type="text" value={formData.address}
                onChange={(e) => setFormData(p => ({ ...p, address: e.target.value }))}
                placeholder="625 Kelton Ave" className="input" />
            </Field>
            <RangeSlider min={0.1} max={4} step={0.1} value={formData.distanceFromCampus}
              onChange={(value) => setFormData(p => ({ ...p, distanceFromCampus: value }))}
              formatValue={(v) => `${v.toFixed(1)} mi`}
              label="Distance to campus" minLabel="0.1 mi" maxLabel="4 mi" />
          </FormSection>

          <FormSection title="The room">
            <div id="roomType" className="scroll-mt-24">
              <ChipGroup label="Room type" required options={roomTypeOptions}
                selected={formData.roomType ? [formData.roomType] : []}
                onChange={(s) => setFormData(p => ({ ...p, roomType: s[0] as RoomType }))}
                multiSelect={false} />
              <FieldError message={errors.roomType} />
            </div>
            <div id="bathroomType" className="scroll-mt-24">
              <ChipGroup label="Bathroom" required options={bathroomOptions}
                selected={formData.bathroomType ? [formData.bathroomType] : []}
                onChange={(s) => setFormData(p => ({ ...p, bathroomType: s[0] as BathroomType }))}
                multiSelect={false} />
              <FieldError message={errors.bathroomType} />
            </div>
            <div id="roommatePreference" className="scroll-mt-24">
              <ChipGroup label="Roommates" required options={roommateOptions}
                selected={formData.roommatePreference ? [formData.roommatePreference] : []}
                onChange={(s) => setFormData(p => ({ ...p, roommatePreference: s[0] as RoommatePreference }))}
                multiSelect={false} />
              <FieldError message={errors.roommatePreference} />
            </div>
          </FormSection>

          <FormSection title="Availability" description="Pick a quarter to fill in the dates, or set them yourself.">
            <div id="quarters" className="scroll-mt-24">
              <ChipGroup label="Quarter" required options={quarterOptions}
                selected={formData.quarters} onChange={handleQuarterChange} multiSelect />
              <FieldError message={errors.quarters} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="moveInDate" label="Move in" required error={errors.moveInDate}>
                <input id="moveInDate-input" type="date" value={formData.moveInDate}
                  onChange={(e) => handleDateChange('moveInDate', e.target.value)} className="input" />
              </Field>
              <Field id="moveOutDate" label="Move out" required error={errors.moveOutDate}>
                <input id="moveOutDate-input" type="date" value={formData.moveOutDate}
                  onChange={(e) => handleDateChange('moveOutDate', e.target.value)} className="input" />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Price">
            <Field id="price" label="Monthly rent" required error={errors.price} hint="Include utilities in the description if they’re extra.">
              <div className="relative max-w-xs">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-subtle">$</span>
                <input id="price-input" type="number" inputMode="numeric" value={formData.price}
                  onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))}
                  placeholder="1,500" min={100} max={10000} className="input pl-8 pr-16" />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-subtle">/ month</span>
              </div>
            </Field>
          </FormSection>

          <FormSection title="Amenities" description="Select everything your place has.">
            <AmenityPicker
              amenities={formData.amenities}
              onToggle={toggleAmenity}
              onParkingChange={(parking) => setFormData(p => ({ ...p, amenities: { ...p.amenities, parking } }))}
            />
          </FormSection>

          <FormSection id="images" title="Photos" description="Add up to 8. The first one is your cover photo.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {imageFiles.length > 0 && formData.images.filter(Boolean).map((url, index) => (
                <PhotoTile key={url} src={url} cover={index === 0} onRemove={() => removeImage(index)} />
              ))}
              {imageFiles.length < 8 && <PhotoDropzone count={imageFiles.length} onFiles={handleImageUpload} />}
            </div>
            <FieldError message={errors.images} />
          </FormSection>

          <FormSection title="Description">
            <Field id="description" label="About your place" required error={errors.description}>
              <textarea id="description-input" value={formData.description}
                onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                placeholder="The space, your roommates, the neighborhood, what’s included…" rows={7} maxLength={1000}
                className="textarea" />
              <p className="mt-1.5 text-right text-xs text-ink-faint tabular-nums">{formData.description.length}/1000</p>
            </Field>
          </FormSection>

          {errors.submit && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{errors.submit}</div>
          )}
        </form>
      </div>

      <FormFooter
        note={
          isFormValid() ? (
            <span className="flex items-center gap-1.5 text-ink"><Icon name="check" size={16} className="text-green-600" /> Ready to publish</span>
          ) : (
            <span className="hidden sm:inline">{photoCount} photo{photoCount === 1 ? '' : 's'} · fields marked * are required</span>
          )
        }
      >
        <button type="button" onClick={() => router.back()} className="btn-ghost hidden sm:inline-flex">Cancel</button>
        <button onClick={handleSubmit} disabled={isSubmitting} className="btn-primary btn-lg min-w-[170px]">
          {isSubmitting ? (
            <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Publishing…</>
          ) : 'Publish listing'}
        </button>
      </FormFooter>
    </div>
  );
}
