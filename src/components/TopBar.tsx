import {
  BookOpen,
  CalendarDays,
  Moon,
  Settings2,
  Sprout,
  Sun,
  Sunrise,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { usePlanner } from '../state/planner';
import type { ViewKey } from '../types';

const NAV: { key: ViewKey; label: string; icon: LucideIcon }[] = [
  { key: 'today', label: 'Today', icon: Sunrise },
  { key: 'garden', label: 'Garden', icon: Sprout },
  { key: 'budget', label: 'Budget', icon: Wallet },
  { key: 'reading', label: 'Reading', icon: BookOpen },
  { key: 'calendar', label: 'Calendar', icon: CalendarDays },
];

function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19.5" fill="var(--logo-bg)" />
      <path
        d="M20 32 C 19 27 21 22 20 17"
        stroke="var(--logo-stem)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M20 27 C 15 27 12.5 24 12 20.5 C 16.5 20.5 19.3 23 20 27 Z" fill="var(--logo-stem)" opacity="0.8" />
      <path d="M20 25 C 25 25 27.5 22 28 18.5 C 23.5 18.5 20.7 21 20 25 Z" fill="var(--logo-stem)" />
      <circle cx="20" cy="12.5" r="3.2" fill="var(--accent)" />
      <circle cx="15" cy="14" r="2.9" fill="var(--accent)" />
      <circle cx="25" cy="14" r="2.9" fill="var(--accent)" />
      <circle cx="17" cy="9.5" r="2.9" fill="var(--accent)" />
      <circle cx="23" cy="9.5" r="2.9" fill="var(--accent)" />
      <circle cx="20" cy="12.2" r="2" fill="#ffe0a8" />
    </svg>
  );
}

export function TopBar() {
  const { data, view, setView, setTheme, setSettingsOpen } = usePlanner();
  const initial = (data.profile.name.trim()[0] ?? 'S').toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand" onClick={() => setView('today')} aria-label="Softhour — go to Today">
          <LogoMark />
          <span className="brand-name display">Softhour</span>
        </button>

        <nav className="nav" aria-label="Sections">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`nav-item ${view === key ? 'is-active' : ''}`}
              onClick={() => setView(key)}
              aria-current={view === key ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-actions">
          <div className="theme-switch" role="group" aria-label="Theme">
            <button
              type="button"
              className={`theme-btn ${data.theme === 'light' ? 'is-active' : ''}`}
              onClick={() => setTheme('light')}
              aria-pressed={data.theme === 'light'}
              title="Morning light theme"
            >
              <Sun size={15} aria-hidden="true" />
              <span className="theme-btn-label">Light</span>
            </button>
            <button
              type="button"
              className={`theme-btn ${data.theme === 'plum' ? 'is-active' : ''}`}
              onClick={() => setTheme('plum')}
              aria-pressed={data.theme === 'plum'}
              title="Plum night theme"
            >
              <Moon size={15} aria-hidden="true" />
              <span className="theme-btn-label">Plum</span>
            </button>
          </div>
          <button
            type="button"
            className="avatar-btn"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open your space and settings"
            title="Your space & settings"
          >
            <span aria-hidden="true">{initial}</span>
            <Settings2 size={13} className="avatar-gear" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
