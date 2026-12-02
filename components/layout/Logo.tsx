import Link from 'next/link';

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" fill="#2774AE" rx="112" />
      <path
        d="M256 118 L404 236 V386 a20 20 0 0 1 -20 20 H300 V300 H212 V406 H128 a20 20 0 0 1 -20 -20 V236 Z"
        fill="#FFFFFF"
      />
      <circle cx="256" cy="226" r="26" fill="#FFC72C" />
    </svg>
  );
}

export default function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 shrink-0 ${className}`} aria-label="BruinLease home">
      <LogoMark size={32} />
      <span className="text-[19px] font-semibold tracking-[-0.02em] text-ink">
        Bruin<span className="text-brand">Lease</span>
      </span>
    </Link>
  );
}
