'use client';

import { useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Icon from '@/components/common/Icon';
import Logo, { LogoMark } from '@/components/layout/Logo';
import { useAuth } from '@/lib/hooks/useAuth';

function LoginForm() {
  const { signInWithEmail, verifyOtp } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [normalizedEmail, setNormalizedEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const authError = searchParams.get('error');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) { setError('Please enter your email address'); return; }

    let norm = email.toLowerCase().trim();
    if (norm.endsWith('@g.ucla.edu')) {
      norm = norm.replace('@g.ucla.edu', '@ucla.edu');
    }
    setNormalizedEmail(norm);

    setIsLoading(true);
    const { error: authErr } = await signInWithEmail(email);
    setIsLoading(false);

    if (authErr) {
      setError(authErr);
    } else {
      setSent(true);
      setTimeout(() => inputRefs[0].current?.focus(), 100);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 7) {
      inputRefs[index + 1].current?.focus();
    }

    if (newOtp.every(d => d !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8);
    if (pasted.length === 8) {
      const newOtp = pasted.split('');
      setOtp(newOtp);
      inputRefs[7].current?.focus();
      handleVerify(pasted);
    }
  };

  const handleVerify = async (code: string) => {
    setVerifying(true);
    setError('');
    const { error: verifyErr } = await verifyOtp(normalizedEmail, code);
    setVerifying(false);

    if (verifyErr) {
      setError('Invalid code. Please try again.');
      setOtp(['', '', '', '', '', '', '', '']);
      inputRefs[0].current?.focus();
    } else {
      const next = searchParams.get('next') || '/';
      router.push(next);
    }
  };

  if (sent) {
    return (
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-subtle">
          <Icon name="mail" size={24} className="text-brand" />
        </div>
        <h1 className="title-lg">Check your email</h1>
        <p className="mt-2 text-[15px] text-ink-subtle">
          We sent an 8-digit code to <span className="font-semibold text-ink">{normalizedEmail}</span>
        </p>

        <div className="mt-8 grid grid-cols-8 gap-1.5 sm:gap-2" onPaste={handleOtpPaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={inputRefs[i]}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(i, e)}
              disabled={verifying}
              aria-label={`Digit ${i + 1}`}
              className="h-12 w-full rounded-xl border border-line text-center text-lg font-semibold text-ink transition-colors focus:border-ink focus:outline-none disabled:opacity-50 sm:h-14"
            />
          ))}
        </div>

        {error && <p className="field-error">{error}</p>}

        <button
          onClick={() => handleVerify(otp.join(''))}
          disabled={otp.some(d => d === '') || verifying}
          className="btn-primary btn-lg mt-6 w-full"
        >
          {verifying ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Verifying…
            </>
          ) : (
            'Verify and continue'
          )}
        </button>

        <p className="mt-6 text-sm text-ink-subtle">
          Didn&apos;t get it? Check spam, or{' '}
          <button
            onClick={() => { setSent(false); setEmail(''); setOtp(['', '', '', '', '', '', '', '']); setError(''); }}
            className="font-semibold text-ink underline underline-offset-4"
          >
            use a different email
          </button>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[400px]">
      <h1 className="title-lg">Sign in to BruinLease</h1>
      <p className="mt-2 text-[15px] text-ink-subtle">Use your UCLA email. We&apos;ll send you a one-time code — no password needed.</p>

      {authError && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          Authentication failed. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="label">UCLA email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="joebruin@ucla.edu"
            className="input"
            disabled={isLoading}
          />
          {error && <p className="field-error">{error}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary btn-lg w-full">
          {isLoading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Sending code…
            </>
          ) : (
            'Continue'
          )}
        </button>
      </form>

      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-surface p-4">
        <Icon name="checkmark.seal.fill" size={20} className="mt-0.5 shrink-0 text-brand" />
        <p className="text-sm text-ink-muted">
          Signing in with a UCLA address gets you the <span className="font-semibold text-ink">Verified Bruin</span> badge on your listings.
        </p>
      </div>

      <p className="mt-8 text-xs text-ink-subtle">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-[100dvh] bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-brand p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="rounded-[9px] bg-white/10 p-0.5"><LogoMark size={32} /></div>
          <span className="text-[19px] font-semibold tracking-[-0.02em]">BruinLease</span>
        </div>
        <div>
          <h2 className="max-w-md text-[40px] font-semibold leading-[46px] tracking-[-0.02em]">
            Subleases near campus, from people who get it.
          </h2>
          <ul className="mt-8 space-y-4 text-[16px] text-white/85">
            {[
              'Every lister signs in with a UCLA email',
              'Search by quarter — Winter, Spring, Summer, Fall',
              'Message directly. No fees, no middlemen.',
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-brand">
                  <Icon name="check" size={13} strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/60">Made by Bruins, for Bruins.</p>
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-32 right-24 h-96 w-96 rounded-full bg-white/5" />
      </div>

      {/* Form */}
      <div className="flex flex-col">
        <div className="page flex h-16 items-center lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <Suspense fallback={<div className="h-64 w-full max-w-[400px] rounded-2xl skeleton" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
