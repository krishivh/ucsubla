'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../common/Icon';
import Avatar from '../common/Avatar';
import Logo from './Logo';
import SearchBar from './SearchBar';
import { useAuth } from '@/lib/hooks/useAuth';

export interface HeaderSearchProps {
  value: string;
  onChange: (value: string) => void;
  onFilterClick: () => void;
  activeFilterCount?: number;
}

interface HeaderProps {
  search?: HeaderSearchProps;
}

const navLinks = [
  { href: '/bookmarks', label: 'Saved', icon: 'heart' },
  { href: '/messages', label: 'Messages', icon: 'message' },
];

export default function Header({ search }: HeaderProps) {
  const pathname = usePathname();
  const { supabaseUser, profile, loading } = useAuth();
  const displayName = profile?.name ?? supabaseUser?.email?.split('@')[0] ?? '';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-line safe-top">
      <div className="page flex h-16 items-center gap-4 md:h-[72px]">
        <Logo />

        {/* Desktop search */}
        <div className="hidden flex-1 justify-center md:flex">
          {search && (
            <div className="w-full max-w-[520px]">
              <SearchBar {...search} />
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            href="/listing/new"
            className="btn-ghost btn-sm hidden rounded-full px-4 md:inline-flex"
          >
            List your place
          </Link>

          {/* Mobile: compact list button */}
          <Link href="/listing/new" className="btn-primary btn-sm rounded-full md:hidden" aria-label="List your place">
            <Icon name="plus" size={16} strokeWidth={2.5} />
            List
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {navLinks.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`icon-btn ${active ? 'bg-surface text-brand' : ''}`}
                  aria-label={l.label}
                  title={l.label}
                >
                  <Icon name={l.icon} size={20} />
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:block md:pl-2">
            {loading ? (
              <div className="h-9 w-9 rounded-full skeleton" />
            ) : supabaseUser ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 transition-shadow hover:shadow-card"
                aria-label="Your profile"
              >
                <Avatar name={displayName} size="sm" />
                <span className="max-w-[120px] truncate text-sm font-medium text-ink">{displayName}</span>
              </Link>
            ) : (
              <Link href="/login" className="btn-secondary btn-sm rounded-full px-4">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
