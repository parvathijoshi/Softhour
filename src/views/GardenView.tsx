import type { CSSProperties } from 'react';
import { ArrowRight, Check, Lock, Sprout } from 'lucide-react';
import { usePlanner } from '../state/planner';
import { Landscape } from '../components/Landscape';
import { PlantSprite } from '../components/Plant';
import { MILESTONE_ICONS } from '../lib/icons';
import { TILE_PALETTES } from '../lib/theme';
import {
  STAGE_LABELS,
  habitAmount,
  habitPct,
  isComplete,
  plantStage,
  progressText,
} from '../lib/garden';
import { addDays, dateKey, formatShort, mondayIndex, WEEKDAYS_MIN } from '../lib/date';

export function GardenView() {
  const { data, today, todayStr, stats, level, milestones, skyMood, setView, selectHabit } = usePlanner();

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(today, i - 13);
    const k = dateKey(d);
    const blooms = data.habits.reduce(
      (sum, h) => sum + (isComplete(h, habitAmount(data.logs, h.id, k)) ? 1 : 0),
      0,
    );
    return { k, d, blooms, tended: blooms > 0, isToday: k === todayStr };
  });

  return (
    <div className="view-stack">
      <header className="view-head">
        <div>
          <h1 className="view-title display">Garden</h1>
          <p className="view-sub">It grows a little every time you show up.</p>
        </div>
        <div className="level-badge">
          <span className="level-kicker">Garden level</span>
          <span className="level-name display">{level.name}</span>
        </div>
      </header>

      <section className="hero garden-hero" aria-label="Your garden">
        <Landscape
          idPrefix="garden"
          theme={data.theme}
          mood={skyMood}
          habits={data.habits}
          logs={data.logs}
          todayStr={todayStr}
          stats={stats}
        />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-copy">
          <p className="hero-title garden-hero-line">
            {stats.blooms} {stats.blooms === 1 ? 'bloom' : 'blooms'}, growing softly.
          </p>
          <p className="hero-sub">
            {stats.tendedDays} {stats.tendedDays === 1 ? 'day' : 'days'} you showed up
            <span className="hero-sep" aria-hidden="true">
              ·
            </span>
            {stats.streak > 0 ? `${stats.streak}-day streak` : 'a fresh start today'}
          </p>
        </div>
      </section>

      <section className="card garden-progress" aria-label="Garden progress">
        <div className="stat-row">
          <div className="stat">
            <p className="stat-label">Blooms grown</p>
            <p className="stat-value">{stats.blooms}</p>
          </div>
          <div className="stat">
            <p className="stat-label">Days you showed up</p>
            <p className="stat-value">{stats.tendedDays}</p>
          </div>
          <div className="stat">
            <p className="stat-label">Current streak</p>
            <p className="stat-value">
              {stats.streak}
              <span className="stat-unit"> {stats.streak === 1 ? 'day' : 'days'}</span>
            </p>
          </div>
          <div className="stat">
            <p className="stat-label">Garden level</p>
            <p className="stat-value stat-value-text">{level.name}</p>
          </div>
        </div>

        <div className="level-meter">
          <div className="level-meter-head">
            <span>
              {level.next ? (
                <>
                  {level.toNext} more {level.toNext === 1 ? 'bloom' : 'blooms'} to{' '}
                  <strong>{level.next.name}</strong>
                </>
              ) : (
                'Every level reached — a wildflower sanctuary.'
              )}
            </span>
            <span className="level-meter-note">
              {level.next ? `${stats.blooms} / ${level.next.at} blooms` : `${stats.blooms} blooms`}
            </span>
          </div>
          <div
            className="meter meter-lg"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(level.pct * 100)}
            aria-label={level.next ? `Progress toward ${level.next.name}` : 'Garden level progress'}
          >
            <span className="meter-fill" style={{ width: `${level.pct * 100}%` }} />
          </div>
        </div>
      </section>

      <section className="card showup-card" aria-label="The last 14 days">
        <header className="card-head">
          <div>
            <h2 className="card-title display">Showing up</h2>
            <p className="card-sub">The last 14 days — a sprout for every day with at least one bloom</p>
          </div>
        </header>
        <div className="showup-scroll">
          <ol className="showup-strip">
            {last14.map((d) => (
              <li
                key={d.k}
                className={`showup-day ${d.tended ? 'is-tended' : ''} ${d.isToday ? 'is-today' : ''}`}
                title={`${formatShort(d.k)} · ${d.blooms} ${d.blooms === 1 ? 'bloom' : 'blooms'}`}
              >
                <span className="showup-weekday">{WEEKDAYS_MIN[mondayIndex(d.d)]}</span>
                <span className="showup-date">{d.d.getDate()}</span>
                <span className="showup-dot" aria-hidden="true">
                  {d.tended && <Sprout size={14} strokeWidth={2.2} />}
                </span>
                <span className="sr-only">
                  {d.blooms} {d.blooms === 1 ? 'bloom' : 'blooms'}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="garden-plants" aria-label="Your plants today">
        <header className="section-head">
          <div>
            <h2 className="section-title display">In your meadow today</h2>
            <p className="section-sub">Each habit is a plant. Tend it today and it blooms.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView('today')}>
            Open today <ArrowRight size={14} aria-hidden="true" />
          </button>
        </header>

        {data.habits.length === 0 ? (
          <div className="card empty">
            <p className="empty-title display">Nothing planted yet.</p>
            <p className="empty-text">Head to Today and plant your first habit.</p>
            <button type="button" className="btn btn-primary" onClick={() => setView('today')}>
              Go to Today
            </button>
          </div>
        ) : (
          <div className="plant-grid">
            {data.habits.map((habit) => {
              const pal = TILE_PALETTES[data.theme][habit.color];
              const amount = habitAmount(data.logs, habit.id, todayStr);
              const pct = habitPct(habit, amount);
              const stage = plantStage(pct);
              const style = {
                '--pc-accent': pal.accent,
                '--plant-stem':
                  data.theme === 'plum' ? 'rgba(150,212,177,0.95)' : 'rgba(58,116,90,0.95)',
                '--plant-center': '#ffd98a',
              } as CSSProperties;
              return (
                <button
                  key={habit.id}
                  type="button"
                  className={`plant-card ${stage === 3 ? 'is-bloom' : ''}`}
                  style={style}
                  onClick={() => {
                    selectHabit(habit.id);
                    setView('today');
                  }}
                  aria-label={`${habit.name}: ${STAGE_LABELS[stage]} — ${progressText(habit, amount)}. Open in Today.`}
                >
                  <span className="plant-card-stage" aria-hidden="true">
                    <PlantSprite
                      stage={stage}
                      variant={habit.flower}
                      accent={pal.accent}
                      size={78}
                      delay={(habit.flower % 4) * -0.6}
                    />
                  </span>
                  <span className="plant-card-name">{habit.name}</span>
                  <span className="plant-card-state">{STAGE_LABELS[stage]}</span>
                  <span className="plant-card-meta">{progressText(habit, amount)}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="card milestones-card" aria-label="Garden milestones">
        <header className="card-head">
          <div>
            <h2 className="card-title display">What&rsquo;s growing next</h2>
            <p className="card-sub">Little garden surprises that appear as you show up</p>
          </div>
        </header>
        <ul className="milestone-list">
          {milestones.map((m) => {
            const MIcon = MILESTONE_ICONS[m.id];
            const left = Math.max(0, m.at - m.value);
            const noun =
              m.kind === 'days'
                ? left === 1
                  ? 'day'
                  : 'days'
                : left === 1
                  ? 'bloom'
                  : 'blooms';
            return (
              <li key={m.id} className={`milestone ${m.unlocked ? 'is-unlocked' : ''}`}>
                <span className="milestone-icon" aria-hidden="true">
                  <MIcon size={18} strokeWidth={1.9} />
                </span>
                <div className="milestone-text">
                  <p className="milestone-label">{m.label}</p>
                  <p className="milestone-hint">{m.hint}</p>
                </div>
                <div className="milestone-state">
                  {m.unlocked ? (
                    <span className="pill pill-good">
                      <Check size={12} strokeWidth={2.6} aria-hidden="true" /> Growing
                    </span>
                  ) : (
                    <span className="pill pill-muted">
                      <Lock size={11} aria-hidden="true" /> {left} more {noun}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
