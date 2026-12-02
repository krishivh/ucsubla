'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '../common/Icon';

const navItems = [
  { name: 'Explore', icon: 'search', path: '/' },
  { name: 'Saved', icon: 'heart', path: '/bookmarks' },
  { name: 'Messages', icon: 'message', path: '/messages' },
  { name: 'Profile', icon: 'person', path: '/profile' },
];

/** Mobile-only tab bar. Hidden from md and up, where the header carries navigation. */
export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur-md md:hidden"
      aria-label="Tabs"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2 pt-1.5 pb-safe">
        {navItems.map((item) => {
          const isActive =
            item.path === '/'
              ? pathname === '/'
              : pathname.startsWith(item.path) ||
                (item.path === '/profile' && (pathname.startsWith('/my-listings') || pathname.startsWith('/settings')));
          return (
            <Link
              key={item.path}
              href={item.path}
              className="flex min-w-[64px] flex-col items-center gap-1 rounded-lg py-1 active:scale-95 transition-transform"
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon
                name={item.icon}
                size={22}
                strokeWidth={isActive ? 2.4 : 1.9}
                className={isActive ? 'text-brand' : 'text-ink-faint'}
              />
              <span className={`text-[11px] leading-none font-medium ${isActive ? 'text-brand' : 'text-ink-subtle'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
