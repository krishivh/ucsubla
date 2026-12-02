'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Icon from '../common/Icon';
import ImageCarousel from './ImageCarousel';

/**
 * Mobile: swipeable full-bleed carousel.
 * Desktop: one large photo plus up to four thumbnails; clicking any opens a full-screen viewer.
 */
export default function ListingGallery({ images, alt }: { images: string[]; alt: string }) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  useEffect(() => {
    if (viewerIndex === null) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setViewerIndex(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [viewerIndex]);

  const thumbs = images.slice(1, 5);

  return (
    <>
      {/* Mobile */}
      <div className="md:hidden">
        <ImageCarousel images={images} alt={alt} className="aspect-[4/3]" />
      </div>

      {/* Desktop */}
      <div
        className={`relative hidden h-[460px] gap-2 overflow-hidden rounded-3xl md:grid ${
          thumbs.length === 0 ? 'grid-cols-1' : thumbs.length === 1 ? 'grid-cols-2' : 'grid-cols-4 grid-rows-2'
        }`}
      >
        {images.length === 0 && (
          <div className="flex items-center justify-center bg-surface">
            <Icon name="house" size={56} className="text-ink-faint" strokeWidth={1.5} />
          </div>
        )}
        {images[0] && (
          <GalleryTile
            src={images[0]}
            alt={`${alt} — photo 1`}
            onClick={() => setViewerIndex(0)}
            className={thumbs.length >= 2 ? 'col-span-2 row-span-2' : ''}
            priority
          />
        )}
        {thumbs.map((src, i) => (
          <GalleryTile
            key={src + i}
            src={src}
            alt={`${alt} — photo ${i + 2}`}
            onClick={() => setViewerIndex(i + 1)}
            className={
              thumbs.length === 2 ? 'col-span-2' : thumbs.length === 3 && i === 2 ? 'col-span-2' : ''
            }
          />
        ))}
        {images.length > 1 && (
          <button
            onClick={() => setViewerIndex(0)}
            className="btn-secondary btn-sm absolute bottom-4 right-4 shadow-card"
          >
            <Icon name="photos" size={16} />
            Show all {images.length} photos
          </button>
        )}
      </div>

      {/* Full-screen viewer */}
      {viewerIndex !== null && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-black animate-overlay" role="dialog" aria-modal="true">
          <div className="flex h-16 shrink-0 items-center justify-between px-4 text-white">
            <button
              onClick={() => setViewerIndex(null)}
              className="flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-white/10"
            >
              <Icon name="xmark" size={18} />
              Close
            </button>
          </div>
          <div className="flex flex-1 items-center justify-center px-4 pb-10">
            <ImageCarousel
              images={images}
              alt={alt}
              startIndex={viewerIndex}
              className="aspect-[4/3] max-w-[min(1100px,calc((100dvh-7rem)*1.333))] rounded-2xl bg-black"
            />
          </div>
        </div>
      )}
    </>
  );
}

function GalleryTile({
  src,
  alt,
  onClick,
  className = '',
  priority = false,
}: {
  src: string;
  alt: string;
  onClick: () => void;
  className?: string;
  priority?: boolean;
}) {
  const [error, setError] = useState(false);
  return (
    <button onClick={onClick} className={`group relative overflow-hidden bg-surface ${className}`} aria-label={`Open ${alt}`}>
      {!error ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover transition duration-300 group-hover:brightness-90"
          onError={() => setError(true)}
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Icon name="house" size={40} className="text-ink-faint" strokeWidth={1.5} />
        </div>
      )}
    </button>
  );
}
