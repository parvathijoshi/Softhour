import { useState } from 'react';
import { Share, X } from 'lucide-react';

const DISMISS_KEY = 'softhour.install-hint.v1';

/** Only show on iPhone/iPad Safari, when the app isn't already on the Home Screen. */
function shouldShow() {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const ua = nav.userAgent;
  const isIos =
    /iphone|ipad|ipod/i.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|chrome|android/i.test(ua);
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
  if (!isIos || !isSafari || standalone) return false;
  try {
    return window.localStorage.getItem(DISMISS_KEY) !== '1';
  } catch {
    return true;
  }
}

/** A gentle tip for adding Softhour to the iPhone Home Screen. */
export function InstallHint() {
  const [show, setShow] = useState(shouldShow);
  if (!show) return null;
  return (
    <div className="install-hint" role="note">
      <span className="install-hint-icon" aria-hidden="true">
        <Share size={15} />
      </span>
      <p>
        To use Softhour like an app, tap <strong>Share</strong> then <strong>Add to Home Screen</strong>.
      </p>
      <button
        type="button"
        className="icon-btn install-hint-close"
        aria-label="Dismiss install tip"
        onClick={() => {
          setShow(false);
          try {
            window.localStorage.setItem(DISMISS_KEY, '1');
          } catch {
            // ignore
          }
        }}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
