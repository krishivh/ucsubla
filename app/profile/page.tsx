'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Icon from '@/components/common/Icon';
import Avatar from '@/components/common/Avatar';
import PageShell from '@/components/layout/PageShell';
import { useAuth } from '@/lib/hooks/useAuth';

export default function ProfilePage() {
  const router = useRouter();
  const { profile, supabaseUser, signOut, loading } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const displayName = profile?.name ?? supabaseUser?.email?.split('@')[0] ?? 'Bruin';
  const email = profile?.email ?? supabaseUser?.email ?? '';

  const menuItems = [
    { icon: 'house', label: 'My listings', sub: 'Edit or remove places you’ve posted', href: '/my-listings' },
    { icon: 'heart', label: 'Saved', sub: 'Listings you’ve hearted', href: '/bookmarks' },
    { icon: 'message', label: 'Messages', sub: 'Conversations with listers and renters', href: '/messages' },
    { icon: 'gear', label: 'Settings', sub: 'Notifications and privacy', href: '/settings' },
  ];

  return (
    <PageShell>
      <div className="page-narrow pt-8 md:pt-12">
        <h1 className="display">Profile</h1>

        {loading ? (
          <div className="mt-8 h-28 rounded-3xl skeleton" />
        ) : (
          <div className="mt-8 flex items-center gap-5 rounded-3xl border border-line p-6 shadow-card">
            <Avatar name={displayName} size="lg" />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-semibold tracking-[-0.01em] text-ink">{displayName}</h2>
              <p className="truncate text-[15px] text-ink-subtle">{email}</p>
              {profile?.verifiedUCLA && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-brand-subtle px-2.5 py-1 text-xs font-semibold text-brand">
                  <Icon name="checkmark.seal.fill" size={14} />
                  Verified Bruin
                </span>
              )}
            </div>
          </div>
        )}

        <Link
          href="/listing/new"
          className="mt-6 flex items-center justify-between gap-4 rounded-3xl bg-surface px-6 py-5 transition-colors hover:bg-line-soft"
        >
          <div>
            <p className="font-semibold text-ink">List your place</p>
            <p className="text-sm text-ink-subtle">Heading out for a quarter? Find someone to take your room.</p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <Icon name="plus" size={20} />
          </div>
        </Link>

        <nav className="mt-8 divide-y divide-line border-y border-line" aria-label="Account">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href} className="group flex items-center gap-4 py-4">
              <Icon name={item.icon} size={22} className="text-ink-muted" strokeWidth={1.8} />
              <div className="flex-1">
                <p className="text-[16px] font-medium text-ink">{item.label}</p>
                <p className="text-sm text-ink-subtle">{item.sub}</p>
              </div>
              <Icon name="chevron.right" size={18} className="text-ink-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </nav>

        <button
          onClick={handleSignOut}
          className="mt-6 flex items-center gap-2 rounded-lg py-2 text-[15px] font-semibold text-ink underline underline-offset-4 hover:text-red-600"
        >
          <Icon name="logout" size={18} />
          Sign out
        </button>
      </div>
    </PageShell>
  );
}
