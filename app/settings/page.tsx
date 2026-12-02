'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Icon from '@/components/common/Icon';
import PageShell from '@/components/layout/PageShell';
import { Switch } from '@/components/filters/ToggleSwitch';

interface Settings {
  notifyMessages: boolean;
  notifyListingAlerts: boolean;
  notifyVerification: boolean;
  showEmail: boolean;
}

const defaultSettings: Settings = {
  notifyMessages: true,
  notifyListingAlerts: true,
  notifyVerification: false,
  showEmail: false,
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="title mb-2">{title}</h2>
      <div className="divide-y divide-line border-b border-line">{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('user-settings');
    if (saved) setSettings({ ...defaultSettings, ...JSON.parse(saved) });
  }, []);

  const updateSetting = (key: keyof Settings, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem('user-settings', JSON.stringify(updated));
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const Toggle = ({ label, description, settingKey }: { label: string; description?: string; settingKey: keyof Settings }) => (
    <div className="flex items-center justify-between gap-6 py-4">
      <div>
        <p className="text-[16px] text-ink">{label}</p>
        {description && <p className="mt-0.5 text-sm text-ink-subtle">{description}</p>}
      </div>
      <Switch checked={settings[settingKey]} onChange={(v) => updateSetting(settingKey, v)} label={label} />
    </div>
  );

  const Row = ({ label, onTap }: { label: string; onTap: () => void }) => (
    <button onClick={onTap} className="group flex w-full items-center justify-between py-4 text-left">
      <span className="text-[16px] text-ink">{label}</span>
      <Icon name="chevron.right" size={18} className="text-ink-faint transition-transform group-hover:translate-x-0.5" />
    </button>
  );

  return (
    <PageShell>
      {toast && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white shadow-float animate-fade-in">
          {toast}
        </div>
      )}

      <div className="page-narrow pt-8 md:pt-12">
        <Link href="/profile" className="-ml-2 mb-4 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-ink hover:bg-surface">
          <Icon name="arrow.left" size={16} />
          Profile
        </Link>
        <h1 className="display">Settings</h1>

        <Group title="Notifications">
          <Toggle label="New messages" description="When someone messages you about a listing" settingKey="notifyMessages" />
          <Toggle label="Listing alerts" description="New places that match your filters" settingKey="notifyListingAlerts" />
          <Toggle label="Verification updates" settingKey="notifyVerification" />
        </Group>

        <Group title="Privacy">
          <Toggle label="Show my email to other users" settingKey="showEmail" />
        </Group>

        <Group title="About">
          <div className="flex items-center justify-between py-4">
            <span className="text-[16px] text-ink">Version</span>
            <span className="text-[15px] text-ink-subtle">1.0.0</span>
          </div>
          <Row label="Terms of Service" onTap={() => showToast('Coming soon')} />
          <Row label="Privacy Policy" onTap={() => showToast('Coming soon')} />
        </Group>
      </div>
    </PageShell>
  );
}
