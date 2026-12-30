import { useState, type FormEvent } from 'react';
import { Check, LogOut, RotateCcw, Sprout } from 'lucide-react';
import { usePlanner, type SyncStatus } from '../state/planner';
import type { SkyPreference } from '../types';
import { Modal } from './Modal';

const SKY_OPTIONS: { key: SkyPreference; label: string }[] = [
  { key: 'auto', label: 'Auto' },
  { key: 'morning', label: 'Morning' },
  { key: 'day', label: 'Day' },
  { key: 'dusk', label: 'Dusk' },
  { key: 'night', label: 'Night' },
];

const SYNC_COPY: Record<SyncStatus, string> = {
  local: 'Signed in.',
  syncing: 'Syncing…',
  synced: 'Synced — your planner is safe in the cloud.',
  offline: 'Offline — changes will sync when you’re back online.',
  error: 'Couldn’t reach the cloud just now. Your changes are safe on this device.',
};

function SyncSettings() {
  const { account, authReady, syncStatus, signUp, signIn, signOutAccount, sendPasswordReset } =
    usePlanner();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (!authReady) {
    return <p className="field-hint">Checking your account…</p>;
  }

  if (account) {
    return (
      <div className="sync-account-box">
        <div className="sync-account">
          <span className={`sync-dot sync-dot-${syncStatus}`} aria-hidden="true" />
          <div className="sync-account-text">
            <strong>{account.email}</strong>
            <span role="status">{SYNC_COPY[syncStatus]}</span>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setError('');
            setNotice('');
            void signOutAccount();
          }}
        >
          <LogOut size={14} aria-hidden="true" /> Sign out
        </button>
        <p className="field-hint">
          Signing out keeps your planner on this device. Sign back in anytime to sync again.
        </p>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }
    if (password.length < 6) {
      setError('Use at least 6 characters for your password.');
      return;
    }
    setBusy(true);
    const res = mode === 'signup' ? await signUp(email, password) : await signIn(email, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Something went wrong. Please try again.');
      return;
    }
    setPassword('');
    if (mode === 'signup') setNotice('Account created — syncing your planner now.');
  };

  const forgot = async () => {
    if (!email.trim()) {
      setError('Type your email above first, then tap “Forgot password?”.');
      return;
    }
    setError('');
    setNotice('');
    const res = await sendPasswordReset(email);
    if (res.ok) setNotice('Password reset email sent — check your inbox.');
    else setError(res.error ?? 'Couldn’t send the reset email.');
  };

  return (
    <>
      <p className="field-hint">
        Your planner is saved on this device. Create an account to keep a private cloud copy
        that follows you to your iPhone and survives clearing Safari.
      </p>
      <form className="sync-form" onSubmit={submit} noValidate>
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          aria-label="Email"
        />
        <input
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (6+ characters)"
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          aria-label="Password"
        />
        {error && (
          <p className="form-msg is-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="form-msg is-ok" role="status">
            {notice}
          </p>
        )}
        <div className="sync-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setMode(mode === 'signup' ? 'signin' : 'signup');
              setError('');
              setNotice('');
            }}
          >
            {mode === 'signup' ? 'I already have an account' : 'Create an account'}
          </button>
        </div>
        {mode === 'signin' && (
          <button type="button" className="link-btn" onClick={() => void forgot()}>
            Forgot password?
          </button>
        )}
      </form>
    </>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const { data, account, setName, setTheme, setSkyPreference, resetDemo, startFresh } =
    usePlanner();
  const [name, setLocalName] = useState(data.profile.name);
  const [confirm, setConfirm] = useState<'none' | 'fresh' | 'sample'>('none');

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    setName(name);
    onClose();
  };

  return (
    <Modal title="Your space" subtitle="A few small ways to make Softhour feel like yours." onClose={onClose}>
      <div className="form settings-form">
        <form className="settings-block" onSubmit={saveName}>
          <label className="field">
            <span className="field-label">What should we call you?</span>
            <div className="inline-row">
              <input
                className="input"
                value={name}
                onChange={(e) => setLocalName(e.target.value)}
                placeholder="Your first name"
                maxLength={24}
                autoFocus
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Save
              </button>
            </div>
          </label>
        </form>

        <div className="settings-block">
          <span className="field-label">Theme</span>
          <div className="theme-picker" role="group" aria-label="Theme">
            <button
              type="button"
              className={`theme-card ${data.theme === 'plum' ? 'is-active' : ''}`}
              onClick={() => setTheme('plum')}
              aria-pressed={data.theme === 'plum'}
            >
              <span className="theme-swatch swatch-plum" aria-hidden="true">
                <span className="swatch-sky" />
                <span className="swatch-line" />
                <span className="swatch-line short" />
              </span>
              <span className="theme-card-text">
                <strong>Plum night</strong>
                <span>Dusk skies and deep plum</span>
              </span>
              {data.theme === 'plum' && <Check size={16} className="theme-check" aria-hidden="true" />}
            </button>
            <button
              type="button"
              className={`theme-card ${data.theme === 'light' ? 'is-active' : ''}`}
              onClick={() => setTheme('light')}
              aria-pressed={data.theme === 'light'}
            >
              <span className="theme-swatch swatch-light" aria-hidden="true">
                <span className="swatch-sky" />
                <span className="swatch-line" />
                <span className="swatch-line short" />
              </span>
              <span className="theme-card-text">
                <strong>Morning light</strong>
                <span>Warm cream and soft sage</span>
              </span>
              {data.theme === 'light' && <Check size={16} className="theme-check" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div className="settings-block">
          <span className="field-label">Sky mood above your meadow</span>
          <div className="chip-row" role="group" aria-label="Sky mood">
            {SKY_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className={`chip ${data.skyPreference === opt.key ? 'is-active' : ''}`}
                onClick={() => setSkyPreference(opt.key)}
                aria-pressed={data.skyPreference === opt.key}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="field-hint">
            {data.skyPreference === 'auto'
              ? 'Auto follows the hour where you are — morning, day, dusk or night.'
              : 'Your sky stays on this mood until you switch it back to Auto.'}
          </p>
        </div>

        <div className="settings-block settings-sync">
          <span className="field-label">Sync across devices</span>
          <SyncSettings />
        </div>

        <div className="settings-block settings-data">
          <span className="field-label">Your data</span>
          <p className="field-hint">
            {account
              ? `Synced with ${account.email}. Everything you add is kept in the cloud and available offline.`
              : 'Everything you write lives only in this browser on this device — no account, no cloud.'}
          </p>
          {confirm === 'none' && (
            <div className="data-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirm('fresh')}
              >
                <Sprout size={14} aria-hidden="true" /> Start fresh
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirm('sample')}
              >
                <RotateCcw size={14} aria-hidden="true" /> Restore the sample day
              </button>
            </div>
          )}
          {confirm === 'fresh' && (
            <div className="confirm-row">
              <span>Clear all habits, logs, money, books and plans and start fresh?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  startFresh();
                  onClose();
                }}
              >
                Start fresh
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirm('none')}
              >
                Keep mine
              </button>
            </div>
          )}
          {confirm === 'sample' && (
            <div className="confirm-row">
              <span>Replace everything with the sample day?</span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  resetDemo();
                  onClose();
                }}
              >
                Restore sample
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirm('none')}
              >
                Keep mine
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
