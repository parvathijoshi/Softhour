import { useEffect, useState, type CSSProperties } from 'react';
import { Check, Flame, Minus, Pause, Play, Plus, Square, Trash2 } from 'lucide-react';
import { usePlanner } from '../state/planner';
import { TILE_PALETTES } from '../lib/theme';
import { HABIT_ICONS } from '../lib/icons';
import { addDays, clock, dateKey, formatShort, mondayIndex, WEEKDAYS_MIN } from '../lib/date';
import {
  formatAmount,
  habitAmount,
  habitPct,
  habitStreak,
  isComplete,
  plantStage,
  progressText,
  remainingText,
} from '../lib/garden';
import { Glass } from './Glass';
import { PlantSprite } from './Plant';

const DIAL_R = 70;
const DIAL_C = 2 * Math.PI * DIAL_R;

export function HabitDetail() {
  const {
    data,
    today,
    todayStr,
    selectedHabit: habit,
    timer,
    timerElapsedSec,
    incrementHabit,
    toggleHabit,
    startTimer,
    pauseTimer,
    resumeTimer,
    finishTimer,
    removeHabit,
  } = usePlanner();

  const [confirmRemove, setConfirmRemove] = useState(false);
  useEffect(() => {
    setConfirmRemove(false);
  }, [habit?.id]);

  if (!habit) {
    return (
      <aside className="card detail-card" aria-label="Habit details">
        <div className="empty">
          <p className="empty-title display">A quiet corner</p>
          <p className="empty-text">Plant a habit to see its little details here.</p>
        </div>
      </aside>
    );
  }

  const pal = TILE_PALETTES[data.theme][habit.color];
  const amount = habitAmount(data.logs, habit.id, todayStr);
  const complete = isComplete(habit, amount);
  const pct = habitPct(habit, amount);
  const stage = plantStage(pct);
  const Icon = HABIT_ICONS[habit.icon];
  const active = timer?.habitId === habit.id;
  const running = active && timer?.status === 'running';
  const pendingMin = active && timer ? Math.max(0, (timerElapsedSec - timer.committedSec) / 60) : 0;
  const projected = Math.min(habit.target, amount + pendingMin);
  const remainingSec = Math.max(0, (habit.target - projected) * 60);
  const projectedPct = habitPct(habit, projected);
  const streak = habitStreak(data.logs, habit, today);
  const isWater = habit.id === 'h-water';

  const style = {
    '--dt-accent': pal.accent,
    '--dt-bg1': pal.bg1,
    '--dt-bg2': pal.bg2,
    '--dt-fg': pal.fg,
    '--plant-stem': data.theme === 'plum' ? '#8fd0aa' : '#3f8064',
  } as CSSProperties;

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    const k = dateKey(d);
    const v = habitAmount(data.logs, habit.id, k);
    return {
      k,
      d,
      amount: v,
      complete: isComplete(habit, v),
      pct: habitPct(habit, v),
      isToday: k === todayStr,
    };
  });

  const subText = active
    ? `${progressText(habit, projected)} · timer ${running ? 'running' : 'paused'}`
    : progressText(habit, amount);

  const countControls = (
    <>
      <div className="detail-controls">
        <button
          type="button"
          className="round-btn"
          onClick={() => incrementHabit(habit.id, -habit.step)}
          disabled={amount <= 0}
          aria-label={`Remove ${habit.step} ${habit.unit}`}
        >
          <Minus size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="btn btn-primary detail-add"
          onClick={() => incrementHabit(habit.id, habit.step)}
          disabled={complete}
        >
          {complete ? (
            <>
              <Check size={16} aria-hidden="true" /> Done for today
            </>
          ) : (
            <>
              <Plus size={16} aria-hidden="true" /> {habit.addLabel}
            </>
          )}
        </button>
      </div>
      <p className="detail-hint">
        {complete ? 'Goal reached for today — beautifully tended.' : remainingText(habit, amount)}
      </p>
    </>
  );

  return (
    <aside className="card detail-card" style={style} aria-label={`${habit.name} details`}>
      <header className="detail-head">
        <div>
          <h3 className="detail-title display">{habit.name}</h3>
          <p className="detail-sub">{subText}</p>
        </div>
        <span className="detail-icon" aria-hidden="true">
          <Icon size={18} strokeWidth={1.9} />
        </span>
      </header>

      {habit.type === 'timer' ? (
        <>
          <div className="detail-visual">
            <div className="bloom-dial timer-dial">
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <circle cx="80" cy="80" r={DIAL_R} fill="none" stroke="var(--line-strong)" strokeWidth="6" />
                <circle
                  cx="80"
                  cy="80"
                  r={DIAL_R}
                  fill="none"
                  stroke={pal.accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={DIAL_C}
                  strokeDashoffset={DIAL_C * (1 - (active ? projectedPct : pct))}
                  transform="rotate(-90 80 80)"
                  style={{ transition: active ? 'stroke-dashoffset 0.4s linear' : 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div className="timer-center">
                {active ? (
                  <>
                    <span className="timer-clock">{clock(remainingSec)}</span>
                    <span className="timer-state">{running ? 'counting softly…' : 'paused'}</span>
                  </>
                ) : (
                  <>
                    <span className="timer-minutes">
                      {formatAmount(projected)}
                      <small> / {habit.target} min</small>
                    </span>
                    <span className="timer-state">{complete ? 'complete for today' : 'ready when you are'}</span>
                  </>
                )}
              </div>
              <PlantSprite
                stage={stage}
                variant={habit.flower}
                accent={pal.accent}
                size={50}
                className="timer-plant"
              />
            </div>
          </div>
          <div className="detail-controls">
            {active ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary detail-add"
                  onClick={running ? pauseTimer : resumeTimer}
                >
                  {running ? (
                    <>
                      <Pause size={15} aria-hidden="true" /> Pause
                    </>
                  ) : (
                    <>
                      <Play size={15} aria-hidden="true" /> Resume
                    </>
                  )}
                </button>
                <button type="button" className="btn btn-ghost" onClick={finishTimer}>
                  <Square size={13} aria-hidden="true" /> Finish session
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-primary detail-add"
                  onClick={() => startTimer(habit.id)}
                  disabled={complete}
                >
                  {complete ? (
                    <>
                      <Check size={16} aria-hidden="true" /> Done for today
                    </>
                  ) : (
                    <>
                      <Play size={15} aria-hidden="true" /> {amount > 0 ? 'Resume timer' : 'Start timer'}
                    </>
                  )}
                </button>
                {!complete && (
                  <button type="button" className="btn btn-ghost" onClick={() => toggleHabit(habit.id)}>
                    Mark done
                  </button>
                )}
              </>
            )}
          </div>
          <p className="detail-hint">
            {complete
              ? 'Goal reached for today — beautifully tended.'
              : active
                ? 'Pause or finish any time; the minutes you sat stay logged.'
                : remainingText(habit, amount)}
          </p>
        </>
      ) : isWater ? (
        <>
          <div className="detail-visual detail-visual-glass">
            <Glass pct={pct} accent={pal.accent} total={habit.target} count={amount} />
          </div>
          {countControls}
        </>
      ) : (
        <>
          <div className="detail-visual">
            <div className="bloom-dial">
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <circle cx="80" cy="80" r={DIAL_R} fill="none" stroke="var(--line-strong)" strokeWidth="6" />
                <circle
                  cx="80"
                  cy="80"
                  r={DIAL_R}
                  fill="none"
                  stroke={pal.accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={DIAL_C}
                  strokeDashoffset={DIAL_C * (1 - pct)}
                  transform="rotate(-90 80 80)"
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div className="bloom-center">
                <PlantSprite stage={stage} variant={habit.flower} accent={pal.accent} size={92} />
              </div>
            </div>
          </div>
          {countControls}
        </>
      )}

      <div className="detail-week">
        <div className="detail-week-head">
          <span className="detail-label">Last 7 days</span>
          <span className="detail-streak">
            <Flame size={13} aria-hidden="true" />
            {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
          </span>
        </div>
        <ol className="week-dots">
          {week.map((d) => (
            <li key={d.k} className="week-day">
              <span className="week-letter">{WEEKDAYS_MIN[mondayIndex(d.d)]}</span>
              <span
                className={`week-dot ${d.complete ? 'is-done' : d.pct > 0 ? 'is-partial' : ''} ${
                  d.isToday ? 'is-today' : ''
                }`}
                style={{ '--dot': pal.accent } as CSSProperties}
                title={`${formatShort(d.k)}: ${progressText(habit, d.amount)}`}
              >
                {d.complete && <Check size={11} strokeWidth={3} aria-hidden="true" />}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <footer className="detail-foot">
        {confirmRemove ? (
          <div className="confirm-row">
            <span>Remove this habit and its history?</span>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => removeHabit(habit.id)}>
              Remove
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmRemove(false)}>
              Keep
            </button>
          </div>
        ) : (
          <button type="button" className="text-btn" onClick={() => setConfirmRemove(true)}>
            <Trash2 size={13} aria-hidden="true" /> Remove habit
          </button>
        )}
      </footer>
    </aside>
  );
}
