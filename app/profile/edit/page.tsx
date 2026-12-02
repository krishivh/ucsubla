'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/common/Icon';
import Avatar from '@/components/common/Avatar';
import { FlowHeader } from '@/components/listing-form/FormParts';
import { mockUser } from '@/lib/mockData';

export default function EditProfilePage() {
  const router = useRouter();
  const [name, setName] = useState(mockUser.name);
  const [toast, setToast] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user-profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.name) setName(parsed.name);
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 400));
    localStorage.setItem('user-profile', JSON.stringify({ name: name.trim() }));
    setIsSaving(false);
    showToast('Profile updated');
    setTimeout(() => router.back(), 800);
  };

  return (
    <div className="min-h-[100dvh] bg-white">
      {toast && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white shadow-float animate-fade-in">
          {toast}
        </div>
      )}

      <FlowHeader title="Edit profile" onCancel={() => router.back()} />

      <div className="page-narrow max-w-lg pt-10">
        <h1 className="display">Edit profile</h1>

        <div className="mt-8 flex items-center gap-5">
          <button onClick={() => showToast('Photo upload coming soon')} className="relative" aria-label="Change photo">
            <Avatar name={name || mockUser.name} size="xl" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-ink">
              <Icon name="pencil" size={13} className="text-white" />
            </span>
          </button>
          <p className="text-sm text-ink-subtle">Tap your photo to change it.</p>
        </div>

        <div className="mt-8 space-y-6">
          <div>
            <label htmlFor="display-name" className="label">Display name</label>
            <input
              id="display-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={50}
              className="input"
            />
          </div>
          <div>
            <label htmlFor="ucla-email" className="label">School email</label>
            <input id="ucla-email" type="email" value={mockUser.email} readOnly className="input cursor-not-allowed bg-surface text-ink-subtle" />
            <p className="hint">Your school email can’t be changed.</p>
          </div>
        </div>

        <div className="mt-10 flex gap-3">
          <button onClick={() => router.back()} className="btn-secondary btn-lg flex-1">Cancel</button>
          <button onClick={handleSave} disabled={isSaving || !name.trim()} className="btn-primary btn-lg flex-1">
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
