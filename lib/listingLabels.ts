import type { Listing, RoomType, BathroomType, RoommatePreference } from './types';

export function roomTypeLabel(t: RoomType): string {
  return t === 'triple+' ? 'Triple+ room' : t === 'double' ? 'Double room' : 'Single room';
}

export function bathroomLabel(t: BathroomType): string {
  return t === 'private' ? 'Private bath' : 'Shared bath';
}

export function roommateLabel(p: RoommatePreference): string {
  return p === 'coed' ? 'Co-ed' : p === 'female' ? 'Female roommates' : 'Male roommates';
}

export function formatMiles(mi: number): string {
  return `${Number(mi).toFixed(1).replace(/\.0$/, '')} mi to campus`;
}

/** Amenities present on a listing, with an icon for each. */
export function listingAmenities(listing: Listing): { key: string; label: string; icon: string }[] {
  const a = listing.amenities;
  const items: { key: string; label: string; icon: string; show: boolean }[] = [
    { key: 'furnished', label: 'Furnished', icon: 'sofa', show: a.furnished },
    { key: 'internet', label: 'Wi‑Fi / internet', icon: 'wifi', show: a.internet },
    { key: 'ac', label: 'Air conditioning', icon: 'ac', show: a.ac },
    { key: 'fridge', label: 'Fridge', icon: 'fridge', show: a.fridge },
    { key: 'microwave', label: 'Microwave', icon: 'microwave', show: a.microwave },
    { key: 'dishwasher', label: 'Dishwasher', icon: 'dishwasher', show: a.dishwasher },
    { key: 'laundryInUnit', label: 'In-unit laundry', icon: 'laundry', show: a.laundryInUnit },
    { key: 'laundryOnSite', label: 'On-site laundry', icon: 'laundry', show: a.laundryOnSite },
    { key: 'balcony', label: 'Balcony / patio', icon: 'sun', show: a.balcony },
    {
      key: 'parking',
      label: a.parking ? `${a.parking.charAt(0).toUpperCase()}${a.parking.slice(1)} parking` : '',
      icon: 'car',
      show: !!a.parking,
    },
    { key: 'fitnessCenter', label: 'Fitness center', icon: 'fitness', show: a.fitnessCenter },
    { key: 'pool', label: 'Pool', icon: 'pool', show: a.pool },
    { key: 'hotTub', label: 'Hot tub / spa', icon: 'bath', show: a.hotTub },
    { key: 'accessible', label: 'Wheelchair accessible', icon: 'accessible', show: a.accessible },
    { key: 'groundFloor', label: 'Ground floor', icon: 'building', show: !!a.groundFloor },
  ];
  return items.filter((i) => i.show).map(({ key, label, icon }) => ({ key, label, icon }));
}
