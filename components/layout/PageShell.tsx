'use client';

import Header, { type HeaderSearchProps } from './Header';
import BottomNav from './BottomNav';

interface PageShellProps {
  children: React.ReactNode;
  search?: HeaderSearchProps;
  /** Hide the mobile tab bar (for focused flows that have their own bottom action bar). */
  hideBottomNav?: boolean;
  className?: string;
}

export default function PageShell({ children, search, hideBottomNav = false, className = '' }: PageShellProps) {
  return (
    <div className="min-h-[100dvh] bg-white">
      <Header search={search} />
      <main className={`${hideBottomNav ? '' : 'pb-24 md:pb-16'} ${className}`}>{children}</main>
      {!hideBottomNav && <BottomNav />}
    </div>
  );
}
