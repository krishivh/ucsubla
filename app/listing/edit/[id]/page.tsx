'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Icon from '@/components/common/Icon';
import ChipGroup from '@/components/filters/ChipGroup';
import RangeSlider from '@/components/filters/RangeSlider';
import { FlowHeader, FormSection, Field, AmenityPicker, PhotoTile, PhotoDropzone, FormFooter } from '@/components/listing-form/FormParts';
import { formatDateRange } from '@/lib/utils';
import { UCLA_QUARTERS, datestoQuarters, quarterToDates } from '@/lib/quarterDates';
import type { Listing, Quarter, RoomType, BathroomType, RoommatePreference, ParkingType, Amenities } from '@/lib/types';

export default function EditListingPage() {
  const router = useRouter();
  const params = useParams();
  const listingId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    title: '', address: '', distanceFromCampus: 0.5,
    roomType: '' as RoomType | '', bathroomType: '' as BathroomType | '',
    roommatePreference: '' as RoommatePreference | '',
    moveInDate: '', moveOutDate: '', quarters: [] as Quarter[],
    price: '', images: [] as string[], description: '',
    amenities: {
      furnished: false, internet: false, ac: false, fridge: false,
      microwave: false, dishwasher: false, laundryInUnit: false,
      laundryOnSite: false, balcony: false, parking: null as ParkingType | null,
      fitnessCenter: false, pool: false, hotTub: false,
      accessible: false, groundFloor: false,
    },
  });

  // New image files selected by the user (not yet uploaded)
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  // Preview URLs for new files (blob URLs)
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    fetch(`/api/listings/${listingId}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.listing) {
          const l: Listing = data.listing;
          setFormData({
            title: l.title, address: l.address,
            distanceFromCampus: l.distanceFromCampus,
            roomType: l.roomType, bathroomType: l.bathroomType,
            roommatePreference: l.roommatePreference,
            moveInDate: l.moveInDate, moveOutDate: l.moveOutDate,
            quarters: l.quarter, price: String(l.price),
            images: l.images, description: l.description,
            amenities: l.amenities as typeof formData.amenities,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [listingId]);

  const handleDateChange = (field: 'moveInDate' | 'moveOutDate', value: string) => {
    const newMoveIn = field === 'moveInDate' ? value : formData.moveInDate;
    const newMoveOut = field === 'moveOutDate' ? value : formData.moveOutDate;
    const autoQuarters = datestoQuarters(newMoveIn, newMoveOut) as Quarter[];
    setFormData(prev => ({ ...prev, [field]: value, quarters: autoQuarters.length > 0 ? autoQuarters : prev.quarters }));
  };

  const handleQuarterChange = (selectedQuarters: string[]) => {
    const isValidQuarter = (q: string): q is Quarter => ['fall', 'winter', 'spring', 'summer'].includes(q);
    const quarters = selectedQuarters.filter(isValidQuarter);
    const newlyAdded = quarters.find(q => !formData.quarters.includes(q));
    let moveIn = formData.moveInDate;
    let moveOut = formData.moveOutDate;
    if (newlyAdded && (!formData.moveInDate || !formData.moveOutDate)) {
      const dates = quarterToDates(newlyAdded);
      if (dates) { moveIn = dates.moveIn; moveOut = dates.moveOut; }
    }
    setFormData(prev => ({ ...prev, quarters, moveInDate: moveIn, moveOutDate: moveOut }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const incoming = Array.from(files);
    const totalImages = formData.images.length + newImageFiles.length + incoming.length;
    if (totalImages > 8) { alert('Maximum 8 images allowed'); return; }
    setNewImageFiles(prev => [...prev, ...incoming]);
    setNewImagePreviews(prev => [...prev, ...incoming.map(f => URL.createObjectURL(f))]);
  };

  const removeExistingImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const removeNewImage = (index: number) => {
    URL.revokeObjectURL(newImagePreviews[index]);
    setNewImageFiles(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const toggleAmenity = (key: keyof Amenities) => {
    setFormData(prev => ({ ...prev, amenities: { ...prev.amenities, [key]: !prev.amenities[key] } }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Upload any new image files to Supabase Storage
      let uploadedUrls: string[] = [];
      if (newImageFiles.length > 0) {
        const uploadResults = await Promise.all(
          newImageFiles.map(async (file) => {
            const fd = new FormData();
            fd.append('file', file);
            const res = await fetch('/api/upload', { method: 'POST', body: fd });
            if (res.ok) { const { url } = await res.json(); return url as string; }
            return null;
          })
        );
        uploadedUrls = uploadResults.filter(Boolean) as string[];
      }

      // Combine existing (already-uploaded) images with newly uploaded ones
      const allImages = [...formData.images, ...uploadedUrls];

      const payload = {
        title: formData.title, price: Number(formData.price), address: formData.address,
        distance_from_campus: formData.distanceFromCampus, images: allImages,
        room_type: formData.roomType, bathroom_type: formData.bathroomType,
        move_in_date: formData.moveInDate, move_out_date: formData.moveOutDate,
        quarter: formData.quarters, roommate_preference: formData.roommatePreference,
        amenities: formData.amenities, description: formData.description,
      };
      const res = await fetch(`/api/listings/${listingId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (!res.ok) { const { error } = await res.json(); throw new Error(error); }
      router.push(`/listing/${listingId}`);
    } catch (err) {
      setErrors({ submit: err instanceof Error ? err.message : 'Failed to update' });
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

  const totalImages = formData.images.length + newImageFiles.length;

  if (loading) return (
    <div className="min-h-[100dvh] bg-white">
      <FlowHeader title="Edit listing" onCancel={() => router.back()} />
      <div className="page-narrow space-y-4 pt-12 md:max-w-3xl">
        <div className="h-9 w-2/3 rounded skeleton" />
        <div className="h-12 rounded-xl skeleton" />
        <div className="h-12 rounded-xl skeleton" />
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-white pb-32">
      <FlowHeader title="Edit listing" onCancel={() => router.back()} />

      <div className="page-narrow pt-8 md:max-w-3xl md:pt-12">
        <div className="mb-10">
          <p className="eyebrow text-brand">Edit listing</p>
          <h1 className="display mt-2 line-clamp-2">{formData.title || 'Your listing'}</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <FormSection title="The basics">
            <Field id="title" label="Listing title">
              <input id="title-input" type="text" value={formData.title} maxLength={80}
                onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))} className="input" />
            </Field>
            <Field id="address" label="Street address">
              <input id="address-input" type="text" value={formData.address}
                onChange={(e) => setFormData(p => ({ ...p, address: e.target.value }))} className="input" />
            </Field>
            <RangeSlider min={0.1} max={4} step={0.1} value={formData.distanceFromCampus}
              onChange={(v) => setFormData(p => ({ ...p, distanceFromCampus: v }))}
              formatValue={(v) => `${v.toFixed(1)} mi`}
              label="Distance to campus" minLabel="0.1 mi" maxLabel="4 mi" />
          </FormSection>

          <FormSection title="The room">
            <ChipGroup label="Room type" options={roomTypeOptions}
              selected={formData.roomType ? [formData.roomType] : []}
              onChange={(s) => setFormData(p => ({ ...p, roomType: s[0] as RoomType }))} multiSelect={false} />
            <ChipGroup label="Bathroom" options={bathroomOptions}
              selected={formData.bathroomType ? [formData.bathroomType] : []}
              onChange={(s) => setFormData(p => ({ ...p, bathroomType: s[0] as BathroomType }))} multiSelect={false} />
            <ChipGroup label="Roommates" options={roommateOptions}
              selected={formData.roommatePreference ? [formData.roommatePreference] : []}
              onChange={(s) => setFormData(p => ({ ...p, roommatePreference: s[0] as RoommatePreference }))} multiSelect={false} />
          </FormSection>

          <FormSection title="Availability">
            <ChipGroup label="Quarter" options={quarterOptions} selected={formData.quarters}
              onChange={handleQuarterChange} multiSelect />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="moveInDate" label="Move in">
                <input id="moveInDate-input" type="date" value={formData.moveInDate}
                  onChange={(e) => handleDateChange('moveInDate', e.target.value)} className="input" />
              </Field>
              <Field id="moveOutDate" label="Move out">
                <input id="moveOutDate-input" type="date" value={formData.moveOutDate}
                  onChange={(e) => handleDateChange('moveOutDate', e.target.value)} className="input" />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Price">
            <Field id="price" label="Monthly rent">
              <div className="relative max-w-xs">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-subtle">$</span>
                <input id="price-input" type="number" inputMode="numeric" value={formData.price}
                  onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))} className="input pl-8 pr-16" />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-subtle">/ month</span>
              </div>
            </Field>
          </FormSection>

          <FormSection title="Amenities">
            <AmenityPicker
              amenities={formData.amenities}
              onToggle={toggleAmenity}
              onParkingChange={(parking) => setFormData(p => ({ ...p, amenities: { ...p.amenities, parking } }))}
            />
          </FormSection>

          <FormSection title="Photos" description="Up to 8. The first one is your cover photo.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {formData.images.map((url, index) => (
                <PhotoTile key={`existing-${url}-${index}`} src={url} cover={index === 0} onRemove={() => removeExistingImage(index)} />
              ))}
              {newImagePreviews.map((url, index) => (
                <PhotoTile key={`new-${url}`} src={url} badge="New" cover={formData.images.length === 0 && index === 0}
                  onRemove={() => removeNewImage(index)} />
              ))}
              {totalImages < 8 && <PhotoDropzone count={totalImages} onFiles={handleImageUpload} />}
            </div>
          </FormSection>

          <FormSection title="Description">
            <Field id="description" label="About your place">
              <textarea id="description-input" value={formData.description} rows={7} maxLength={1000}
                onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} className="textarea" />
              <p className="mt-1.5 text-right text-xs text-ink-faint tabular-nums">{formData.description.length}/1000</p>
            </Field>
          </FormSection>

          {errors.submit && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{errors.submit}</div>
          )}
        </form>
      </div>

      <FormFooter note={<span className="hidden sm:inline">Changes go live as soon as you save.</span>}>
        <button type="button" onClick={() => router.back()} className="btn-ghost hidden sm:inline-flex">Cancel</button>
        <button onClick={handleSubmit} disabled={isSubmitting} className="btn-primary btn-lg min-w-[150px]">
          {isSubmitting ? (
            <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Saving…</>
          ) : 'Save changes'}
        </button>
      </FormFooter>
    </div>
  );
}
