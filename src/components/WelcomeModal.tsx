import { useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Leaf, Sparkles } from 'lucide-react';
import { usePlanner } from '../state/planner';

/** First-run welcome: pick a name and either a clean planner or the sample day. */
export function WelcomeModal() {
  const { completeOnboarding } = usePlanner();
  const [name, setName] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    completeOnboarding(name, 'fresh');
  };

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
