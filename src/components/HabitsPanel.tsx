import { useState, type CSSProperties, type FormEvent } from 'react';
import { Check, Flame, Pause, Play, Plus, Sprout } from 'lucide-react';
import { usePlanner } from '../state/planner';
import { TILE_PALETTES } from '../lib/theme';
import { HABIT_ICONS } from '../lib/icons';
import { clock } from '../lib/date';
import {
  habitAmount,
  habitPct,
  habitStreak,
  isComplete,
  plantStage,
  progressText,
} from '../lib/garden';
import type { Habit } from '../types';
import { PlantSprite } from './Plant';
import { Modal } from './Modal';

const RING_R = 14;
const RING_C = 2 * Math.PI * RING_R;

function HabitTile({ habit }: { habit: Habit }) {
  const {
    data,
    today,
    todayStr,
    selectedHabitId,
    selectHabit,
    toggleHabit,
    startTimer,
    timer,
    timerElapsedSec,
  } = usePlanner();

  const pal = TILE_PALETTES[data.theme][habit.color];
  const amount = habitAmount(data.logs, habit.id, todayStr);
  const complete = isComplete(habit, amount);
  const pct = habitPct(habit, amount);
  const stage = plantStage(pct);
  const Icon = HABIT_ICONS[habit.icon];
  const selected = selectedHabitId === habit.id;
  const streak = habitStreak(data.logs, habit, today);
  const active = timer?.habitId === habit.id;
  const running = active && timer?.status === 'running';

  const pendingMin = active && timer ? Math.max(0, (timerElapsedSec - timer.committedSec) / 60) : 0;
  const remainingSec = Math.max(0, (habit.target - amount - pendingMin) * 60);

  const style = {
    '--tile-bg1': pal.bg1,
    '--tile-bg2': pal.bg2,
    '--tile-fg': pal.fg,
    '--tile-accent': pal.accent,
    '--plant-stem': data.theme === 'plum' ? 'rgba(190,232,208,0.9)' : 'rgba(58,116,90,0.9)',
  } as CSSProperties;

  const checkInk = data.theme === 'plum' ? '#1d1628' : '#fffdf8';

  const pillContent = active ? (
    <>
      <span className={`tile-pulse ${running ? 'is-running' : ''}`} aria-hidden="true" />
      {clock(remainingSec)}
    </>
  ) : streak > 0 ? (
    <>
      <Flame size={11} aria-hidden="true" />
      {streak}d
    </>
  ) : (
    <>
      <Sprout size={11} aria-hidden="true" />
      new
    </>
  );

  return (
    <article
      className={`habit-tile ${selected ? 'is-selected' : ''} ${complete ? 'is-complete' : ''} ${
        active ? 'is-timing' : ''
      } ${habit.type === 'timer' && !complete ? 'has-play' : ''}`}
      style={style}
    >
      <button
        type="button"
        className="tile-hit"
        onClick={() => selectHabit(habit.id)}
        aria-pressed={selected}
        aria-label={`${habit.name}: ${progressText(habit, amount)}. Open details`}
      />

      <div className="tile-content" aria-hidden="true">
        <div className="tile-top">
          <span className="tile-pill">{pillContent}</span>
        </div>
        <PlantSprite
          stage={stage}
          variant={habit.flower}
          accent={pal.accent}
          size={44}
          sway={false}
          className="tile-plant"
        />
        <div className="tile-text">
          <span className="tile-name">{habit.name}</span>
          <span className="tile-progress">{progressText(habit, amount)}</span>
        </div>
      </div>

      <button
        type="button"
        className="tile-ring"
        onClick={() => toggleHabit(habit.id)}
        aria-label={
          complete ? `Mark ${habit.name} as not done today` : `Mark ${habit.name} as done today`
        }
        title={complete ? 'Done today — tap to undo' : 'Mark done'}
      >
        <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
          <circle cx="17" cy="17" r={RING_R} fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2.6" />
          <circle
            cx="17"
            cy="17"
            r={RING_R}
            fill={complete ? pal.accent : 'none'}
            fillOpacity={complete ? 1 : 0}
            stroke={pal.accent}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C * (1 - pct)}
            transform="rotate(-90 17 17)"
            style={{ transition: 'stroke-dashoffset 0.5s ease, fill-opacity 0.3s ease' }}
          />
        </svg>
        <span className="tile-ring-icon" style={{ color: complete ? checkInk : pal.fg }}>
          {complete ? <Check size={15} strokeWidth={2.6} aria-hidden="true" /> : <Icon size={15} strokeWidth={2} aria-hidden="true" />}
        </span>
      </button>

      {habit.type === 'timer' && !complete && (
        <button
          type="button"
          className={`tile-play ${running ? 'is-running' : ''}`}
          onClick={() => {
            selectHabit(habit.id);
            startTimer(habit.id);
          }}
          aria-label={
            running
              ? `Pause ${habit.name} timer`
              : active
                ? `Resume ${habit.name} timer`
                : `Start ${habit.name} timer`
          }
          title={running ? 'Pause timer' : active ? 'Resume timer' : 'Start timer'}
        >
          {running ? (
            <Pause size={12} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play size={12} fill="currentColor" aria-hidden="true" />
          )}
        </button>
      )}
    </article>
  );
}

function AddHabitModal({ onClose }: { onClose: () => void }) {
  const { addHabit } = usePlanner();
  const [name, setName] = useState('');
  const [type, setType] = useState<'count' | 'timer'>('count');
  const [target, setTarget] = useState('8');
  const [unit, setUnit] = useState('');
  const [step, setStep] = useState('1');
  const [duration, setDuration] = useState('10');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Give your habit a small, clear name.');
      return;
    }
    if (type === 'count') {
      const t = Number(target);
      if (!Number.isFinite(t) || t < 1) {
        setError('Target should be a number of at least 1.');
        return;
      }
      const s = Number(step);
      addHabit({
        name,
        type: 'count',
        target: t,
        unit: unit.trim() || 'times',
        step: Number.isFinite(s) && s >= 1 ? s : 1,
      });
    } else {
      const d = Number(duration);
      if (!Number.isFinite(d) || d < 1) {
        setError('Give the timer at least 1 minute.');
        return;
      }
      addHabit({ name, type: 'timer', target: d, unit: 'min', step: 5 });
    }
    onClose();
  };

  return (
    <Modal title="Plant a new habit" subtitle="Small enough to do on an ordinary day." onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field-label">Name</span>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Stretch before bed"
            maxLength={40}
            autoFocus
          />
        </label>

        <div className="field">
          <span className="field-label">Kind</span>
          <div className="seg" role="group" aria-label="Habit kind">
            <button
              type="button"
              className={`seg-btn ${type === 'count' ? 'is-active' : ''}`}
              onClick={() => setType('count')}
              aria-pressed={type === 'count'}
            >
              Count something
            </button>
            <button
              type="button"
              className={`seg-btn ${type === 'timer' ? 'is-active' : ''}`}
              onClick={() => setType('timer')}
              aria-pressed={type === 'timer'}
            >
              Run a timer
            </button>
          </div>
        </div>

        {type === 'count' ? (
          <div className="field-row">
            <label className="field">
              <span className="field-label">Daily target</span>
              <input
                className="input"
                type="number"
                min={1}
                step={1}
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Unit</span>
              <input
                className="input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="glasses"
                maxLength={18}
              />
            </label>
            <label className="field field-narrow">
              <span className="field-label">Step</span>
              <input
                className="input"
                type="number"
                min={1}
                step={1}
                value={step}
                onChange={(e) => setStep(e.target.value)}
              />
            </label>
          </div>
        ) : (
          <label className="field field-narrow">
            <span className="field-label">Timer length (minutes)</span>
            <input
              className="input"
              type="number"
              min={1}
              step={1}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </label>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Plant habit
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function HabitsPanel() {
  const { data, todayStr } = usePlanner();
  const [adding, setAdding] = useState(false);

  const habits = data.habits;
  const done = habits.filter((h) =>
    isComplete(h, habitAmount(data.logs, h.id, todayStr)),
  ).length;

  return (
    <section className="card habits-card" aria-label="Habits">
      <header className="card-head">
        <div>
          <h2 className="card-title display">Habits</h2>
          <p className="card-sub">
            {done} of {habits.length} done
          </p>
        </div>

        <div className="habit-tools">
          {habits.length > 0 && (
            <div
              className="habit-thread"
              role="img"
              aria-label={`${done} of ${habits.length} habits complete today`}
            >
              <span className="thread-dots">
                {habits.map((h) => {
                  const pal = TILE_PALETTES[data.theme][h.color];
                  const pct = habitPct(h, habitAmount(data.logs, h.id, todayStr));
                  const doneToday = pct >= 1;
                  return (
                    <span
                      key={h.id}
                      className={`thread-dot ${doneToday ? 'is-done' : pct > 0 ? 'is-partial' : ''}`}
                      style={{ '--dot': pal.accent } as CSSProperties}
                    />
                  );
                })}
              </span>
            </div>
          )}
          <button
            type="button"
            className="thread-add"
            onClick={() => setAdding(true)}
            aria-label="Add a habit"
            title="Add a habit"
          >
            <Plus size={17} aria-hidden="true" />
          </button>
        </div>
      </header>

      {habits.length === 0 ? (
        <div className="empty">
          <p className="empty-title display">A bare patch of soil.</p>
          <p className="empty-text">Plant one small habit and watch the meadow fill in.</p>
          <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>
            <Plus size={16} aria-hidden="true" /> Plant your first habit
          </button>
        </div>
      ) : (
        <div className="tile-grid">
          {habits.map((habit) => (
            <HabitTile key={habit.id} habit={habit} />
          ))}
        </div>
      )}

      {adding && <AddHabitModal onClose={() => setAdding(false)} />}
    </section>
  );
}
