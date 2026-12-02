'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import Icon from '@/components/common/Icon';
import PageShell from '@/components/layout/PageShell';
import ListingGallery from '@/components/listings/ListingGallery';
import ReviewCard from '@/components/reviews/ReviewCard';
import { mockListings, mockReviews } from '@/lib/mockData';
import { formatPrice, formatDateRange, formatLongDate, formatTimestamp, getQuarterDisplay } from '@/lib/utils';
import { roomTypeLabel, bathroomLabel, roommateLabel, listingAmenities } from '@/lib/listingLabels';
import { useBookmarks } from '@/lib/hooks/useBookmarks';
import { useAuth } from '@/lib/hooks/useAuth';
import type { Listing } from '@/lib/types';

export default function ListingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const listingId = params.id as string;
  const { supabaseUser } = useAuth();
  const { bookmarkedIds, toggleBookmark } = useBookmarks();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [messaging, setMessaging] = useState(false);
  const [msgModal, setMsgModal] = useState(false);
  const [initialMsg, setInitialMsg] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [msgError, setMsgError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/listings/${listingId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.listing) {
          setListing(data.listing);
        } else {
          const mock = mockListings.find((l) => l.id === listingId);
          setListing(mock ?? null);
        }
      })
      .catch(() => {
        const mock = mockListings.find((l) => l.id === listingId);
        setListing(mock ?? null);
      })
      .finally(() => setLoading(false));
  }, [listingId]);

  useEffect(() => {
    if (!msgModal) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMsgModal(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [msgModal]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const reviews = mockReviews.filter(
    (r) => r.listingId === listingId || (r.address && listing && listing.address.toLowerCase().includes(r.address.toLowerCase()))
  );
  const isBookmarked = bookmarkedIds.includes(listingId);
  const isOwner = !!supabaseUser && !!listing && supabaseUser.id === listing.listerId;

  const openMessage = () => {
    if (!supabaseUser) {
      router.push(`/login?next=/listing/${listingId}`);
      return;
    }
    setMsgError(null);
    setMsgModal(true);
  };

  const handleMessage = async () => {
    if (!supabaseUser) {
      router.push('/login');
      return;
    }
    if (!initialMsg.trim()) return;
    setMessaging(true);
    setMsgError(null);
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, initialMessage: initialMsg }),
      });
      if (res.ok) {
        setMsgModal(false);
        router.push('/messages');
      } else {
        setMsgError('Message didn’t send. Please try again.');
      }
    } finally {
      setMessaging(false);
    }
  };

  const shareListing = async () => {
    const url = `${window.location.origin}/listing/${listingId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: listing?.title, text: `Check out this sublease: ${listing?.title}`, url });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    showToast('Link copied');
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/listing/${listingId}`);
    showToast('Link copied');
  };

  if (loading) {
    return (
      <PageShell hideBottomNav>
        <div className="md:mx-auto md:max-w-page md:px-8 md:pt-6 lg:px-10">
          <div className="aspect-[4/3] skeleton md:aspect-auto md:h-[460px] md:rounded-3xl" />
        </div>
        <div className="page mt-8 space-y-3">
          <div className="h-7 w-2/3 rounded skeleton" />
          <div className="h-4 w-1/3 rounded skeleton" />
        </div>
      </PageShell>
    );
  }

  if (!listing) {
    return (
      <PageShell>
        <div className="page py-24 text-center">
          <h1 className="title-lg">This listing isn’t available</h1>
          <p className="mt-2 text-ink-subtle">It may have been taken down by the lister.</p>
          <Link href="/" className="btn-primary mt-6">
            Browse subleases
          </Link>
        </div>
      </PageShell>
    );
  }

  const amenities = listingAmenities(listing);

  const facts = [
    { icon: 'bed.double.fill', label: roomTypeLabel(listing.roomType), sub: 'Room' },
    { icon: 'shower.fill', label: bathroomLabel(listing.bathroomType), sub: 'Bathroom' },
    { icon: 'person.2', label: roommateLabel(listing.roommatePreference), sub: 'Roommates' },
    { icon: 'location.fill', label: `${listing.distanceFromCampus} mi`, sub: 'To campus' },
  ];

  const ActionButton = ({ className = '' }: { className?: string }) =>
    isOwner ? (
      <Link href={`/listing/edit/${listing.id}`} className={`btn-secondary btn-lg ${className}`}>
        <Icon name="pencil" size={18} />
        Edit listing
      </Link>
    ) : (
      <button onClick={openMessage} className={`btn-primary btn-lg ${className}`}>
        <Icon name="message" size={18} />
        Message lister
      </button>
    );

  return (
    <PageShell hideBottomNav className="pb-32 lg:pb-20">
      {/* Toast */}
      {toast && (
        <div className="fixed left-1/2 top-20 z-[80] -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white shadow-float animate-fade-in">
          {toast}
        </div>
      )}

      {/* Top actions */}
      <div className="page flex h-14 items-center justify-between">
        <button onClick={() => router.back()} className="-ml-2 flex h-10 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink hover:bg-surface">
          <Icon name="arrow.left" size={18} />
          Back
        </button>
        <div className="flex items-center gap-1">
          <button onClick={copyLink} className="hidden h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink underline-offset-4 hover:bg-surface hover:underline sm:flex">
            <Icon name="link" size={16} />
            Copy link
          </button>
          <button onClick={shareListing} className="flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink underline-offset-4 hover:bg-surface hover:underline">
            <Icon name="square.and.arrow.up" size={16} />
            Share
          </button>
          <button
            onClick={() => (supabaseUser ? toggleBookmark(listingId) : router.push('/login'))}
            className="flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink underline-offset-4 hover:bg-surface hover:underline"
            aria-pressed={isBookmarked}
          >
            <Icon name="heart" size={16} className={isBookmarked ? 'fill-[#E5484D] text-[#E5484D]' : ''} />
            {isBookmarked ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Gallery */}
      <div className="md:mx-auto md:max-w-page md:px-8 lg:px-10">
        <ListingGallery images={listing.images} alt={listing.title} />
      </div>

      <div className="page mt-6 md:mt-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
          {/* Main column */}
          <div className="min-w-0">
            <div>
              <h1 className="title-lg">{listing.title}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-ink-muted">
                <span className="font-medium text-ink">{listing.address}</span>
                <span aria-hidden>·</span>
                <span>Posted {formatTimestamp(listing.createdAt).toLowerCase()}</span>
              </p>
            </div>

            {/* Key facts */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.sub} className="rounded-2xl border border-line px-4 py-3.5">
                  <Icon name={f.icon} size={20} className="text-ink" strokeWidth={1.9} />
                  <p className="mt-2 text-[15px] font-semibold leading-5 text-ink">{f.label}</p>
                  <p className="text-[13px] text-ink-subtle">{f.sub}</p>
                </div>
              ))}
            </div>

            {/* Verified */}
            <div className="mt-8 flex items-start gap-4 border-y border-line py-6">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  listing.verifiedUCLA ? 'bg-brand-subtle text-brand' : 'bg-surface text-ink-subtle'
                }`}
              >
                <Icon name={listing.verifiedUCLA ? 'checkmark.seal.fill' : 'person'} size={22} />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-ink">
                  {listing.verifiedUCLA ? 'Listed by a verified Bruin' : 'Lister not yet verified'}
                </p>
                <p className="mt-0.5 text-[15px] text-ink-subtle">
                  {listing.verifiedUCLA
                    ? 'They signed in with a UCLA email address.'
                    : 'They haven’t confirmed a UCLA email yet — ask questions before you commit.'}
                </p>
              </div>
            </div>

            {/* About */}
            <section className="py-8">
              <h2 className="title mb-3">About this place</h2>
              <p className="whitespace-pre-line text-[16px] leading-7 text-ink-muted">{listing.description}</p>
            </section>

            {/* Amenities */}
            {amenities.length > 0 && (
              <section className="border-t border-line py-8">
                <h2 className="title mb-5">What this place offers</h2>
                <ul className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                  {amenities.map((a) => (
                    <li key={a.key} className="flex items-center gap-3.5 text-[16px] text-ink">
                      <Icon name={a.icon} size={22} className="text-ink-muted" strokeWidth={1.7} />
                      {a.label}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Availability */}
            <section className="border-t border-line py-8">
              <h2 className="title mb-5">Availability</h2>
              <div className="grid max-w-md grid-cols-2 overflow-hidden rounded-2xl border border-line">
                <div className="px-4 py-3">
                  <p className="eyebrow">Move in</p>
                  <p className="mt-1 text-[15px] font-semibold text-ink">{formatLongDate(listing.moveInDate)}</p>
                </div>
                <div className="border-l border-line px-4 py-3">
                  <p className="eyebrow">Move out</p>
                  <p className="mt-1 text-[15px] font-semibold text-ink">{formatLongDate(listing.moveOutDate)}</p>
                </div>
              </div>
              {listing.quarter.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {listing.quarter.map((q) => (
                    <span key={q} className="tag">
                      <Icon name="calendar" size={12} />
                      {getQuarterDisplay(q)} quarter
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Reviews */}
            {reviews.length > 0 && (
              <section className="border-t border-line py-8">
                <h2 className="title">What students say about this building</h2>
                <p className="mb-5 mt-1 text-[15px] text-ink-subtle">Collected from public posts — not reviews of this lister.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {reviews.map((r) => (
                    <ReviewCard key={r.id} review={r} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sticky booking card (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-3xl border border-line p-6 shadow-card">
              <p className="text-ink">
                <span className="text-[26px] font-semibold tracking-[-0.02em]">{formatPrice(listing.price)}</span>
                <span className="text-ink-muted"> / month</span>
              </p>
              <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-xl border border-ink/20">
                <div className="px-3.5 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink">Move in</p>
                  <p className="text-sm text-ink-muted">{formatLongDate(listing.moveInDate)}</p>
                </div>
                <div className="border-l border-ink/20 px-3.5 py-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink">Move out</p>
                  <p className="text-sm text-ink-muted">{formatLongDate(listing.moveOutDate)}</p>
                </div>
              </div>
              <ActionButton className="mt-4 w-full" />
              <p className="mt-4 text-center text-[13px] leading-5 text-ink-subtle">
                {isOwner
                  ? 'This is your listing.'
                  : 'You’ll chat directly with the lister. BruinLease never handles payments.'}
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Bottom action bar (mobile / tablet) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-safe shadow-bar lg:hidden">
        <div className="page flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="text-ink">
              <span className="text-lg font-semibold">{formatPrice(listing.price)}</span>
              <span className="text-sm text-ink-muted"> / month</span>
            </p>
            <p className="truncate text-sm text-ink-subtle underline underline-offset-2">
              {formatDateRange(listing.moveInDate, listing.moveOutDate)}
            </p>
          </div>
          <ActionButton className="shrink-0" />
        </div>
      </div>

      {/* Message dialog */}
      {msgModal && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40 animate-overlay sm:items-center sm:p-6"
          onClick={() => setMsgModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="msg-title"
            className="w-full max-w-lg rounded-t-3xl bg-white p-6 pb-safe animate-slideUp sm:rounded-3xl sm:pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 id="msg-title" className="title">
                  Message the lister
                </h2>
                <p className="mt-0.5 truncate text-sm text-ink-subtle">{listing.title}</p>
              </div>
              <button onClick={() => setMsgModal(false)} className="icon-btn -mr-2 -mt-1" aria-label="Close">
                <Icon name="xmark" size={20} />
              </button>
            </div>
            <div className="mb-3 flex flex-wrap gap-2">
              {['Is this still available?', 'Can I come see it?', 'Are utilities included?'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setInitialMsg((m) => (m ? `${m} ${s}` : `Hi! ${s}`))}
                  className="chip h-8 px-3 text-[13px]"
                >
                  {s}
                </button>
              ))}
            </div>
            <textarea
              value={initialMsg}
              onChange={(e) => setInitialMsg(e.target.value)}
              placeholder="Hi! I’m interested in your sublease. Is it still available?"
              rows={4}
              className="textarea"
              autoFocus
            />
            {msgError && <p className="field-error">{msgError}</p>}
            <div className="mt-5 flex gap-3">
              <button onClick={() => setMsgModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleMessage} disabled={!initialMsg.trim() || messaging} className="btn-primary flex-1">
                {messaging ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    <Icon name="send" size={16} />
                    Send
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
