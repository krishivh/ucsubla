'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/common/Icon';
import Avatar from '@/components/common/Avatar';
import Header from '@/components/layout/Header';
import BottomNav from '@/components/layout/BottomNav';
import { useConversations, useMessages } from '@/lib/hooks/useMessages';
import { useAuth } from '@/lib/hooks/useAuth';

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
              ) : conversations.length > 0 ? (
                <ul>
                  {conversations.map((conv) => {
                    const unread =
                      conv.lastMessage &&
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
                              <p className={`truncate text-[15px] text-ink ${unread ? 'font-semibold' : 'font-medium'}`}>
                                {conv.otherProfile?.name ?? 'Bruin'}
                              </p>
                              {conv.lastMessage && (
                                <span className="shrink-0 text-xs text-ink-subtle">{shortTime(conv.lastMessage.created_at)}</span>
                              )}
                            </div>
                            <p className="truncate text-[13px] text-ink-subtle">{conv.listings?.address ?? 'Listing'}</p>
                            <div className="flex items-center gap-2">
                              <p className={`truncate text-sm ${unread ? 'font-medium text-ink' : 'text-ink-subtle'}`}>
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
                    <div className="flex items-center gap-1">
                      <p className="truncate text-[15px] font-semibold text-ink">{selectedConv.otherProfile?.name ?? 'Bruin'}</p>
                      {selectedConv.otherProfile?.verified_ucla && (
                        <Icon name="checkmark.seal.fill" size={15} className="shrink-0 text-brand" />
                      )}
                    </div>
                    <Link
                      href={`/listing/${selectedConv.listing_id}`}
                      className="block truncate text-[13px] text-ink-subtle underline-offset-2 hover:text-ink hover:underline"
                    >
                      {selectedConv.listings?.address ?? 'View listing'}
                    </Link>
                  </div>
                  <Link href={`/listing/${selectedConv.listing_id}`} className="btn-secondary btn-sm hidden rounded-full sm:inline-flex">
                    View listing
                  </Link>
                </div>

                <div className="min-h-0 flex-1 space-y-2 overflow-y-auto py-6 md:px-6">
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
