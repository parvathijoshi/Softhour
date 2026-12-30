import { Pencil } from 'lucide-react';
import { usePlanner } from '../state/planner';
import { Landscape } from './Landscape';
import { formatLongDate, greetingFor } from '../lib/date';
import { habitAmount, isComplete } from '../lib/garden';

export function Hero() {
  const { data, today, todayStr, skyMood, stats, setSettingsOpen } = usePlanner();

  const inBloom = data.habits.filter((h) =>
    isComplete(h, habitAmount(data.logs, h.id, todayStr)),
  ).length;

  return (
    <section className="hero" aria-label="Today at a glance">
      <Landscape
        idPrefix="hero"
        theme={data.theme}
        mood={skyMood}
        habits={data.habits}
        logs={data.logs}
        todayStr={todayStr}
        stats={stats}
      />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-copy">
        <h1 className="hero-title">
          {greetingFor(new Date())},{' '}
          <button
            type="button"
            className="hero-name"
            onClick={() => setSettingsOpen(true)}
            title="Change your name"
          >
            {data.profile.name}
            <Pencil size={16} className="hero-name-pen" aria-hidden="true" />
          </button>
        </h1>
        <p className="hero-sub">
          {formatLongDate(today)}
          <span className="hero-sep" aria-hidden="true">
            ·
          </span>
          {inBloom} of {data.habits.length} in bloom
        </p>
      </div>
    </section>
  );
}
