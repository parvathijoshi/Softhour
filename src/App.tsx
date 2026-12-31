import { X } from 'lucide-react';
import { PlannerProvider, usePlanner } from './state/planner';
import { MoneyfloProvider } from './state/moneyflo';
import { TopBar } from './components/TopBar';
import { SettingsModal } from './components/SettingsModal';
import { WelcomeModal } from './components/WelcomeModal';
import { InstallHint } from './components/InstallHint';
import { TodayView } from './views/TodayView';
import { GardenView } from './views/GardenView';
import { BudgetView } from './views/BudgetView';
import { ReadingView } from './views/ReadingView';
import { CalendarView } from './views/CalendarView';

function Shell() {
  const { data, view, toasts, dismissToast, settingsOpen, setSettingsOpen, account } =
    usePlanner();
  const showWelcome = !data.profile.onboarded;

  return (
    <div className="app">
      <TopBar />

      <main className="main">
        <div className="container">
          <InstallHint />
          <div key={view} className="view-enter">
            {view === 'today' && <TodayView />}
            {view === 'garden' && <GardenView />}
            {view === 'budget' && <BudgetView />}
            {view === 'reading' && <ReadingView />}
            {view === 'calendar' && <CalendarView />}
          </div>
        </div>
      </main>

      <footer className="site-foot">
        <p>
          {account
            ? 'Softhour — plan softly. Synced to your account.'
            : 'Softhour — plan softly. Your day lives only in this browser.'}
        </p>
      </footer>

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast" role="status">
            <span className="toast-mark" aria-hidden="true" />
            <span className="toast-text">{t.text}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      {showWelcome && <WelcomeModal />}
    </div>
  );
}

export default function App() {
  return (
    <PlannerProvider>
      <MoneyfloProvider>
        <Shell />
      </MoneyfloProvider>
    </PlannerProvider>
  );
}
