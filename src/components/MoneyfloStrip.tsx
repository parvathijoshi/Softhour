import { useState, type FormEvent } from 'react';
import { ExternalLink, Link2, LogIn, Unplug } from 'lucide-react';
import { useMoneyflo } from '../state/moneyflo';
import type { MfScope } from '../lib/moneyflo';
import { Modal } from './Modal';

export const MONEYFLO_URL = 'https://moneyflo-household.web.app';

const SCOPES: { key: MfScope; label: string }[] = [
  { key: 'me', label: 'Me' },
  { key: 'partner', label: 'Partner' },
  { key: 'household', label: 'Household' },
];

function MoneyfloConnectModal({ onClose }: { onClose: () => void }) {
  const { connect } = useMoneyflo();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    if (!email.trim()) {
      setError('Enter your MoneyFlo email address.');
      return;
    }
    if (!password) {
      setError('Enter your MoneyFlo password.');
      return;
    }
    setBusy(true);
    const res = await connect(email, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error ?? 'Couldn’t connect to MoneyFlo. Please try again.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      title="Connect MoneyFlo"
      subtitle="Sign in with the email and password you use in MoneyFlo."
      onClose={onClose}
    >
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field-label">MoneyFlo email</span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            autoFocus
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your MoneyFlo password"
            autoComplete="current-password"
          />
        </label>
        {error && (
          <p className="form-msg is-error" role="alert">
            {error}
          </p>
        )}
        <p className="field-hint">
          Softhour reads your household’s budgets, categories and transactions straight from
          MoneyFlo while you’re connected — nothing is copied into Softhour’s cloud, and you
          can disconnect anytime.
        </p>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Connecting…' : 'Connect'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/** The connection strip at the top of the Budget view. */
export function MoneyfloStrip() {
  const mf = useMoneyflo();
  const [open, setOpen] = useState(false);

  if (!mf.authReady) return null;

  if (mf.user) {
    const connected = mf.status === 'ready' && mf.household !== null;
    return (
      <section
        className={`card mf-strip ${connected ? 'is-connected' : ''}`}
        aria-label="MoneyFlo connection"
      >
        <span className="mf-badge" aria-hidden="true">
          <Link2 size={16} />
        </span>
        <div className="mf-strip-text">
          {mf.status === 'connecting' && (
            <>
              <strong>Connecting to MoneyFlo…</strong>
              <p>Reading the household for {mf.user.email}.</p>
            </>
          )}
          {mf.status === 'no-household' && (
            <>
              <strong>No MoneyFlo household yet</strong>
              <p>
                {mf.user.email} isn’t part of a household in MoneyFlo. Create or join one in
                MoneyFlo, then come back — it will appear here on its own.
              </p>
            </>
          )}
          {mf.status === 'error' && (
            <>
              <strong>Couldn’t load MoneyFlo</strong>
              <p>{mf.error ?? 'Something went wrong. Please try again.'}</p>
            </>
          )}
          {connected && mf.household && (
            <>
              <strong>Connected to MoneyFlo</strong>
              <p>
                {mf.user.email} · amounts in {mf.household.baseCurrency} · read-only mirror,
                edits happen in MoneyFlo.
              </p>
            </>
          )}
        </div>
        {connected && (
          <div className="mf-scope" role="group" aria-label="Whose budget">
            {SCOPES.map((s) => (
              <button
                key={s.key}
                type="button"
                className={`mf-scope-btn ${mf.scope === s.key ? 'is-active' : ''}`}
                onClick={() => mf.setScope(s.key)}
                aria-pressed={mf.scope === s.key}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
        <div className="mf-strip-actions">
          <a
            className="btn btn-ghost btn-sm"
            href={MONEYFLO_URL}
            target="_blank"
            rel="noreferrer"
          >
            Open MoneyFlo <ExternalLink size={13} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void mf.disconnect()}
          >
            <Unplug size={14} aria-hidden="true" /> Disconnect
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="card mf-strip" aria-label="MoneyFlo connection">
        <span className="mf-badge" aria-hidden="true">
          <Link2 size={16} />
        </span>
        <div className="mf-strip-text">
          <strong>Use your real MoneyFlo budget here</strong>
          <p>
            Connect MoneyFlo to mirror your household’s budgets, spending and recent
            activity — live, and read-only.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
          <LogIn size={14} aria-hidden="true" /> Connect MoneyFlo
        </button>
      </section>
      {open && <MoneyfloConnectModal onClose={() => setOpen(false)} />}
    </>
  );
}
