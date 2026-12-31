import { useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Leaf, LogIn, Sparkles } from 'lucide-react';
import { usePlanner } from '../state/planner';

/**
 * First-run screen: pick a name and either a clean planner or the sample day —
 * or sign in to an existing Softhour account to bring its planner to this device.
 */
export function WelcomeModal() {
  const { completeOnboarding, signIn } = usePlanner();
  const [view, setView] = useState<'welcome' | 'signin'>('welcome');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    completeOnboarding(name, 'fresh');
  };

  const onSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    if (!email.trim()) {
      setError('Enter your Softhour email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setBusy(true);
    const res = await signIn(email, password);
    if (!res.ok) {
      setBusy(false);
      setError(res.error ?? 'Couldn’t sign in. Please try again.');
      return;
    }
    // If the account has a cloud planner, it is adopted and this screen closes
    // on its own. If not, fall back to the welcome choices — now signed in.
    window.setTimeout(() => {
      setBusy(false);
      setView('welcome');
    }, 2500);
  };

  if (view === 'signin') {
    return createPortal(
      <div className="modal-backdrop welcome-backdrop">
        <div
          className="modal welcome-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
        >
          <div className="welcome-brand">
            <img
              src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
              alt=""
              width={62}
              height={62}
              className="welcome-icon"
            />
            <div>
              <p className="welcome-eyebrow">Softhour · plan softly</p>
              <h2 id="welcome-title" className="display welcome-title">
                Welcome back.
              </h2>
            </div>
          </div>
          <p className="welcome-sub">
            Sign in with your Softhour account to bring your planner to this device.
          </p>

          <form className="welcome-form" onSubmit={onSignIn} noValidate>
            <label className="field">
              <span className="field-label">Email</span>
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
                placeholder="Your password"
                autoComplete="current-password"
              />
            </label>
            {error && (
              <p className="form-msg is-error" role="alert">
                {error}
              </p>
            )}
            <div className="welcome-signin-actions">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={busy}
                onClick={() => {
                  setView('welcome');
                  setError('');
                }}
              >
                <ArrowLeft size={15} aria-hidden="true" /> Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <LogIn size={15} aria-hidden="true" /> {busy ? 'Signing in…' : 'Sign in'}
              </button>
            </div>
          </form>

          <p className="welcome-foot">
            Forgot your password? Sign in here first, then use “Forgot password?” in Your space.
            New to Softhour? Go back and choose Start fresh — you can create an account right
            after, in Your space.
          </p>
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className="modal-backdrop welcome-backdrop">
      <div
        className="modal welcome-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
      >
        <div className="welcome-brand">
          <img
            src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
            alt=""
            width={62}
            height={62}
            className="welcome-icon"
          />
          <div>
            <p className="welcome-eyebrow">Softhour · plan softly</p>
            <h2 id="welcome-title" className="display welcome-title">
              Welcome to your planner.
            </h2>
          </div>
        </div>
        <p className="welcome-sub">
          A calm place for your habits, your garden, your budget and your reading — yours for
          the whole year.
        </p>

        <form className="welcome-form" onSubmit={onSubmit}>
          <label className="field">
            <span className="field-label">What should we call you?</span>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your first name"
              maxLength={24}
              autoFocus
              autoComplete="given-name"
            />
          </label>

          <div className="welcome-choices">
            <button type="submit" className="welcome-choice is-primary">
              <span className="welcome-choice-icon" aria-hidden="true">
                <Leaf size={18} />
              </span>
              <span className="welcome-choice-text">
                <strong>Start fresh</strong>
                <span>A clean meadow for my own habits and plans.</span>
              </span>
            </button>
            <button
              type="button"
              className="welcome-choice"
              onClick={() => completeOnboarding(name, 'sample')}
            >
              <span className="welcome-choice-icon" aria-hidden="true">
                <Sparkles size={18} />
              </span>
              <span className="welcome-choice-text">
                <strong>Explore the sample day</strong>
                <span>Look around first — you can start fresh anytime.</span>
              </span>
            </button>
            <button
              type="button"
              className="welcome-choice"
              onClick={() => {
                setError('');
                setView('signin');
              }}
            >
              <span className="welcome-choice-icon" aria-hidden="true">
                <LogIn size={18} />
              </span>
              <span className="welcome-choice-text">
                <strong>Sign in</strong>
                <span>I already have a Softhour account — bring my planner here.</span>
              </span>
            </button>
          </div>
        </form>

        <p className="welcome-foot">
          Everything is saved on this device. Add a sync account later in Your space to keep
          it on your iPhone too.
        </p>
      </div>
    </div>,
    document.body,
  );
}
