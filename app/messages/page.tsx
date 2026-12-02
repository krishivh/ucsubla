'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/common/Icon';
import Avatar from '@/components/common/Avatar';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import { useConversations, useMessages } from '@/lib/hooks/useMessages';
import { useAuth } from '@/lib/hooks/useAuth';
import { formatPrice } from '@/lib/utils';

type Role = 'requester' | 'lister';
type RoleFilter = 'all' | Role;

const roleMeta: Record<Role, { badge: string; icon: string; badgeClass: string; filterLabel: string }> = {
  requester: {
    badge: 'You reached out',
    icon: 'send',
    badgeClass: 'bg-brand-subtle text-brand',
    filterLabel: 'Places I asked about',
  },
  lister: {
    badge: 'About your listing',
    icon: 'house',
    badgeClass: 'bg-[#FFF4D6] text-[#875C00]',
    filterLabel: 'My listings',
  },
};

function SchoolTag({ school }: { school?: string | null }) {
  if (!school) return null;
  return (
    <span
      className={`inline-flex max-w-[120px] shrink-0 truncate rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        school === 'UCLA' ? 'bg-brand-subtle text-brand' : 'bg-surface text-ink-muted ring-1 ring-line'
      }`}
    >
      {school}
    </span>
  );
}

function RoleBadge({ role }: { role: Role }) {
  const m = roleMeta[role];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${m.badgeClass}`}>
      <Icon name={m.icon} size={11} strokeWidth={2.5} />
      {m.badge}
    </span>
  );
}

const readTimestamps: Record<string, string> = (() => {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem('bruinlease-read-ts') || '{}');
  } catch {
    return {};
  }
})();

function shortTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const diffDays = (now.getTime() - d.getTime()) / 86400000;
  if (diffDays < 7) return d.toLocaleDateString('en-US', { weekday: 'short' });
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function MessagesPage() {
  const { supabaseUser } = useAuth();
  const { conversations, loading: convsLoading, refetch } = useConversations();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const { messages, loading: msgsLoading, sendMessage } = useMessages(selectedId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    if (!selectedId) {
      refetch();
    }
  }, [selectedId, refetch]);

  useEffect(() => {
    if (selectedId) {
      readTimestamps[selectedId] = new Date().toISOString();
      localStorage.setItem('bruinlease-read-ts', JSON.stringify(readTimestamps));
    }
  }, [selectedId]);

  const handleSend = async () => {
    if (!messageText.trim()) return;
    await sendMessage(messageText);
    setMessageText('');
  };

  const syncLastMessage = () => {
    if (selectedId && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      conversations.forEach((c) => {
        if (c.id === selectedId && c.lastMessage) {
          c.lastMessage.text = lastMsg.text;
          c.lastMessage.created_at = lastMsg.timestamp;
        }
      });
      // Update read timestamp to now so our own messages don't trigger the dot
      readTimestamps[selectedId] = new Date().toISOString();
      localStorage.setItem('bruinlease-read-ts', JSON.stringify(readTimestamps));
    }
  };

  const handleBack = () => {
    syncLastMessage();
    setSelectedId(null);
  };

  const selectConversation = (id: string) => {
    if (id === selectedId) return;
    syncLastMessage();
    setSelectedId(id);
  };

  const selectedConv = conversations.find((c) => c.id === selectedId);
  const counts = {
    all: conversations.length,
    requester: conversations.filter((c) => c.myRole === 'requester').length,
    lister: conversations.filter((c) => c.myRole === 'lister').length,
  };
  const visibleConversations =
    roleFilter === 'all' ? conversations : conversations.filter((c) => c.myRole === roleFilter);

  return (
    <div className="flex h-[100dvh] flex-col bg-white">
      <Header />

      <div className="page flex min-h-0 flex-1 md:py-6">
        <div className="flex min-h-0 flex-1 overflow-hidden md:rounded-3xl md:border md:border-line">
          {/* Conversation list */}
          <aside
            className={`min-h-0 w-full flex-col md:flex md:w-[340px] md:shrink-0 md:border-r md:border-line lg:w-[380px] ${
              selectedId ? 'hidden' : 'flex'
            }`}
          >
            <div className="px-0 pb-3 pt-6 md:px-5">
              <h1 className="title-lg">Messages</h1>
              {conversations.length > 0 && (
                <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="tablist" aria-label="Filter conversations">
                  {(['all', 'requester', 'lister'] as RoleFilter[]).map((f) => {
                    const on = roleFilter === f;
                    return (
                      <button
                        key={f}
                        role="tab"
                        aria-selected={on}
                        onClick={() => setRoleFilter(f)}
                        className={`chip h-8 shrink-0 px-3 text-[13px] ${on ? 'chip-active' : ''}`}
                      >
                        {f === 'all' ? 'All' : roleMeta[f].filterLabel}
                        <span className={on ? 'text-white/70' : 'text-ink-faint'}>{counts[f]}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pb-24 md:px-2 md:pb-2">
              {convsLoading ? (
                <div className="space-y-1 md:px-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 py-3">
                      <div className="h-12 w-12 rounded-full skeleton" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-1/2 rounded skeleton" />
                        <div className="h-3.5 w-3/4 rounded skeleton" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : visibleConversations.length > 0 ? (
                <ul>
                  {visibleConversations.map((conv) => {
                    const lastIsMine = !!conv.lastMessage?.sender_id && conv.lastMessage.sender_id === supabaseUser?.id;
                    const unread =
                      !!conv.lastMessage &&
                      !lastIsMine &&
                      (!readTimestamps[conv.id] || conv.lastMessage.created_at > readTimestamps[conv.id]);
                    const active = conv.id === selectedId;
                    const thumb = conv.listings?.images?.[0];
                    return (
                      <li key={conv.id}>
                        <button
                          onClick={() => selectConversation(conv.id)}
                          className={`flex w-full items-center gap-3 rounded-2xl py-3 text-left transition-colors md:px-3 ${
                            active ? 'md:bg-surface' : 'md:hover:bg-surface'
                          }`}
                        >
                          <div className="relative shrink-0">
                            {thumb ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={thumb} alt="" className="h-12 w-12 rounded-xl object-cover" />
                            ) : (
                              <Avatar name={conv.otherProfile?.name ?? '?'} size="md" className="h-12 w-12" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                <p className={`truncate text-[15px] text-ink ${unread ? 'font-semibold' : 'font-medium'}`}>
                                  {conv.otherProfile?.name ?? 'Student'}
                                </p>
                                <SchoolTag school={conv.otherProfile?.school} />
                              </div>
                              {conv.lastMessage && (
                                <span className="shrink-0 text-xs text-ink-subtle">{shortTime(conv.lastMessage.created_at)}</span>
                              )}
                            </div>
                            <div className="mt-0.5 flex min-w-0 items-center gap-1.5">
                              <RoleBadge role={conv.myRole} />
                              <p className="truncate text-[13px] text-ink-subtle">{conv.listings?.address ?? 'Listing'}</p>
                            </div>
                            <div className="mt-0.5 flex items-center gap-2">
                              <p className={`truncate text-sm ${unread ? 'font-medium text-ink' : 'text-ink-subtle'}`}>
                                {lastIsMine && <span className="text-ink-faint">You: </span>}
                                {conv.lastMessage?.text ?? 'No messages yet'}
                              </p>
                              {unread && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
                            </div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : conversations.length > 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="text-[15px] font-medium text-ink">
                    {roleFilter === 'lister' ? 'No one has messaged about your listings yet' : 'You haven’t messaged any listers yet'}
                  </p>
                  <button onClick={() => setRoleFilter('all')} className="mt-3 text-sm font-semibold text-ink underline underline-offset-4">
                    Show all conversations
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center px-6 py-20 text-center">
                  <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-subtle">
                    <Icon name="message" size={28} className="text-brand" strokeWidth={1.9} />
                  </div>
                  <h2 className="title">No messages yet</h2>
                  <p className="mt-2 text-[15px] text-ink-subtle">
                    When you message a lister, the conversation shows up here.
                  </p>
                  <Link href="/" className="btn-primary mt-6">
                    Browse listings
                  </Link>
                </div>
              )}
            </div>
          </aside>

          {/* Thread */}
          <section className={`min-h-0 min-w-0 flex-1 flex-col ${selectedId ? 'flex' : 'hidden md:flex'}`}>
            {selectedConv ? (
              <>
                <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line md:px-5">
                  <button onClick={handleBack} className="icon-btn -ml-2 md:hidden" aria-label="Back to conversations">
                    <Icon name="arrow.left" size={20} />
                  </button>
                  <Avatar name={selectedConv.otherProfile?.name ?? '?'} size="sm" className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[15px] font-semibold text-ink">{selectedConv.otherProfile?.name ?? 'Student'}</p>
                      {selectedConv.otherProfile?.verified_ucla && (
                        <Icon name="checkmark.seal.fill" size={15} className="shrink-0 text-brand" />
                      )}
                      <SchoolTag school={selectedConv.otherProfile?.school} />
                    </div>
                    <p className="truncate text-[13px] text-ink-subtle">
                      {selectedConv.myRole === 'lister' ? 'Interested in your place' : 'Lister of the place you asked about'}
                    </p>
                  </div>
                  <Link href={`/listing/${selectedConv.listing_id}`} className="btn-secondary btn-sm hidden rounded-full sm:inline-flex">
                    View listing
                  </Link>
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto py-6 md:px-6">
                  <Link
                    href={`/listing/${selectedConv.listing_id}`}
                    className="mx-auto mb-6 flex max-w-md items-center gap-3 rounded-2xl border border-line p-3 transition-colors hover:bg-surface"
                  >
                    {selectedConv.listings?.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={selectedConv.listings.images[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface">
                        <Icon name="house" size={20} className="text-ink-faint" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <RoleBadge role={selectedConv.myRole} />
                      <p className="mt-1 text-[13px] leading-5 text-ink-muted">
                        {selectedConv.myRole === 'lister' ? (
                          <>
                            <span className="font-semibold text-ink">{selectedConv.otherProfile?.name ?? 'A student'}</span> reached out about{' '}
                            <span className="font-semibold text-ink">your place</span> at {selectedConv.listings?.address ?? 'your listing'}
                          </>
                        ) : (
                          <>
                            <span className="font-semibold text-ink">You</span> reached out to{' '}
                            {selectedConv.otherProfile?.name ?? 'the lister'} about{' '}
                            <span className="font-semibold text-ink">their place</span> at {selectedConv.listings?.address ?? 'their listing'}
                          </>
                        )}
                        {selectedConv.listings?.price ? <> · {formatPrice(selectedConv.listings.price)}/mo</> : null}
                      </p>
                    </div>
                    <Icon name="chevron.right" size={16} className="shrink-0 text-ink-faint" />
                  </Link>
                  {msgsLoading ? (
                    <div className="py-8 text-center">
                      <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-line border-t-ink" />
                    </div>
                  ) : (
                    messages.map((message) => {
                      const isMine = message.senderId === supabaseUser?.id || message.senderId === 'me';
                      return (
                        <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[78%] rounded-3xl px-4 py-2.5 ${
                              isMine ? 'rounded-br-lg bg-brand text-white' : 'rounded-bl-lg bg-surface text-ink'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words text-[15px] leading-6">{message.text}</p>
                            <span className={`mt-0.5 block text-[11px] ${isMine ? 'text-white/70' : 'text-ink-subtle'}`}>
                              {new Date(message.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="shrink-0 border-t border-line py-3 pb-safe md:px-5 md:pb-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                    className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-5 pr-1.5 focus-within:border-ink"
                  >
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Write a message…"
                      aria-label="Message"
                      className="min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-faint focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!messageText.trim()}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-hover disabled:bg-line disabled:text-ink-faint"
                      aria-label="Send"
                    >
                      <Icon name="send" size={17} />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <Icon name="message" size={36} className="text-ink-faint" strokeWidth={1.5} />
                <p className="mt-3 text-[15px] font-medium text-ink">Select a conversation</p>
                <p className="text-sm text-ink-subtle">Your chats with listers and renters appear on the left.</p>
              </div>
            )}
          </section>
        </div>
      </div>

      {!selectedId && <BottomNav />}
    </div>
  );
}
