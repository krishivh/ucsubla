'use client';

import { useState } from 'react';
import Image from 'next/image';
import Icon from '../common/Icon';

interface ImageCarouselProps {
  images: string[];
  alt: string;
  className?: string;
  startIndex?: number;
}

export default function ImageCarousel({ images, alt, className = '', startIndex = 0 }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const count = images.length;
  const goToPrevious = () => setCurrentIndex((p) => (p === 0 ? count - 1 : p - 1));
  const goToNext = () => setCurrentIndex((p) => (p === count - 1 ? 0 : p + 1));

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > 50) goToNext();
    if (distance < -50) goToPrevious();
    setTouchStart(0);
    setTouchEnd(0);
  };

  if (count === 0) {
    return (
      <div className={`flex aspect-[4/3] items-center justify-center bg-surface ${className}`}>
        <Icon name="house" size={48} className="text-ink-faint" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <div
      className={`group relative w-full overflow-hidden bg-surface ${className}`}
      onTouchStart={(e) => setTouchStart(e.targetTouches[0].clientX)}
      onTouchMove={(e) => setTouchEnd(e.targetTouches[0].clientX)}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex h-full transition-transform duration-300 ease-out"
        style={{ transform: `translateX(-${currentIndex * (100 / count)}%)`, width: `${count * 100}%` }}
      >
        {images.map((src, i) => (
          <div key={i} className="relative h-full flex-shrink-0" style={{ width: `${100 / count}%` }}>
            {!imageError[i] ? (
              <Image
                src={src}
                alt={`${alt} — photo ${i + 1}`}
                fill
                sizes="100vw"
                className="object-cover"
                priority={i === startIndex}
                onError={() => setImageError((prev) => ({ ...prev, [i]: true }))}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Icon name="house" size={48} className="text-ink-faint" strokeWidth={1.5} />
              </div>
            )}
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-card transition hover:scale-105 sm:flex"
            aria-label="Previous photo"
          >
            <Icon name="chevron.left" size={18} className="text-ink" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 shadow-card transition hover:scale-105 sm:flex"
            aria-label="Next photo"
          >
            <Icon name="chevron.right" size={18} className="text-ink" />
          </button>
          <div className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur-sm">
            {currentIndex + 1} / {count}
          </div>
          <div className="absolute bottom-3.5 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-1.5 rounded-full transition-all ${
                  index === currentIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'
                }`}
                aria-label={`Show photo ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
