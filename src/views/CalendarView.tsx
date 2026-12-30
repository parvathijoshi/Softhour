import { useState, type CSSProperties, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus, Sprout, Trash2 } from 'lucide-react';
import { usePlanner } from '../state/planner';
import type { EventCategory } from '../types';
import { EVENT_CATEGORY_ORDER, EVENT_STYLES, TILE_PALETTES } from '../lib/theme';
import { habitAmount, isComplete } from '../lib/garden';
import {
  addDays,
  dateKey,
  daysInMonth,
  formatLongDate,
  formatMonthYear,
  formatTime,
  mondayIndex,
  parseKey,
  relativeDayLabel,
  WEEKDAYS_SHORT,
} from '../lib/date';

export function CalendarView() {
  const { data, today, todayStr, stats, addEvent, removeEvent } = usePlanner();
  const [month, setMonth] = useState(() => ({ y: today.getFullYear(), m: today.getMonth() }));
  const [selected, setSelected] = useState(todayStr);

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState<EventCategory>('calm');
  const [error, setError] = useState('');

  const eventsByDate: Record<string, typeof data.events> = {};
  for (const ev of data.events) {
    (eventsByDate[ev.date] ??= []).push(ev);
  }
  for (const key of Object.keys(eventsByDate)) {
    eventsByDate[key].sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00'));
  }

  const first = new Date(month.y, month.m, 1);
  const lead = mondayIndex(first);
  const dim = daysInMonth(month.y, month.m);
  const gridStart = addDays(first, -lead);
  const totalCells = Math.ceil((lead + dim) / 7) * 7;
  const cells = Array.from({ length: totalCells }, (_, i) => {
    const d = addDays(gridStart, i);
    return {
      key: dateKey(d),
      date: d,
      inMonth: d.getMonth() === month.m && d.getFullYear() === month.y,
    };
  });

  const dayEvents = eventsByDate[selected] ?? [];
  const selectedDate = parseKey(selected);
  const relLabel = relativeDayLabel(selected, today);
  const dayKicker =
    relLabel === 'Today' || relLabel === 'Tomorrow' || relLabel === 'Yesterday'
      ? relLabel
      : 'Selected day';
  const dayBloomCount = data.habits.filter((h) =>
    isComplete(h, habitAmount(data.logs, h.id, selected)),
  ).length;

  const selectCell = (cell: { key: string; date: Date; inMonth: boolean }) => {
    setSelected(cell.key);
    setError('');
    if (!cell.inMonth) setMonth({ y: cell.date.getFullYear(), m: cell.date.getMonth() });
  };

  const goMonth = (delta: number) => {
    const next = new Date(month.y, month.m + delta, 1);
    const ny = next.getFullYear();
    const nm = next.getMonth();
    setMonth({ y: ny, m: nm });
    const isNow = ny === today.getFullYear() && nm === today.getMonth();
    setSelected(isNow ? todayStr : dateKey(new Date(ny, nm, 1)));
  };

  const goToday = () => {
    setMonth({ y: today.getFullYear(), m: today.getMonth() });
    setSelected(todayStr);
  };

  const submitEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give this plan a short name first.');
      return;
    }
    addEvent({ date: selected, time, title, category });
    setTitle('');
    setTime('');
    setError('');
  };

  return (
    <div className="view-stack">
      <header className="view-head">
        <div>
          <h1 className="view-title display">Calendar</h1>
          <p className="view-sub">Plans and small rituals, held gently.</p>
        </div>
        <div className="view-actions">
          <div className="month-switch" role="group" aria-label="Choose month">
            <button
              type="button"
              className="icon-btn"
              onClick={() => goMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <span className="month-label" aria-live="polite">
              {formatMonthYear(month.y, month.m)}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => goMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={goToday}>
            Today
          </button>
        </div>
      </header>

      <div className="calendar-grid">
        <section className="card calendar-card" aria-label={formatMonthYear(month.y, month.m)}>
          <div className="cal-weekdays" aria-hidden="true">
            {WEEKDAYS_SHORT.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="cal-cells">
            {cells.map((cell) => {
              const evs = eventsByDate[cell.key] ?? [];
              const isToday = cell.key === todayStr;
              const isSelected = cell.key === selected;
              const tended = stats.bloomDays.has(cell.key);
              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`cal-cell ${cell.inMonth ? '' : 'is-outside'} ${
                    isToday ? 'is-today' : ''
                  } ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => selectCell(cell)}
                  aria-pressed={isSelected}
                  aria-label={`${formatLongDate(cell.date)}${isToday ? ', today' : ''}, ${evs.length} ${
                    evs.length === 1 ? 'event' : 'events'
                  }`}
                >
                  <span className="cal-top">
                    <span className="cal-daynum">{cell.date.getDate()}</span>
                    {tended && (
                      <span className="cal-tended" title="Habits bloomed this day" aria-hidden="true">
                        <Sprout size={12} strokeWidth={2.2} />
                      </span>
                    )}
                  </span>
                  <span className="cal-events" aria-hidden="true">
                    {evs.slice(0, 3).map((ev) => {
                      const accent =
                        TILE_PALETTES[data.theme][EVENT_STYLES[ev.category].colorKey].accent;
                      return (
                        <span
                          key={ev.id}
                          className="cal-pill"
                          style={{ '--ev-accent': accent } as CSSProperties}
                        >
                          <span className="cal-pill-dot" />
                          <span className="cal-pill-text">{ev.title}</span>
                        </span>
                      );
                    })}
                    {evs.length > 3 && <span className="cal-more">+{evs.length - 3} more</span>}
                  </span>
                  {evs.length > 0 && (
                    <span className="cal-mini-dots" aria-hidden="true">
                      {evs.slice(0, 4).map((ev) => (
                        <span
                          key={ev.id}
                          className="cal-mini-dot"
                          style={{
                            background:
                              TILE_PALETTES[data.theme][EVENT_STYLES[ev.category].colorKey].accent,
                          }}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <footer className="cal-legend" aria-hidden="true">
            <span className="cal-legend-item">
              <Sprout size={12} strokeWidth={2.2} /> a day with blooms
            </span>
            {EVENT_CATEGORY_ORDER.map((cat) => (
              <span key={cat} className="cal-legend-item">
                <span
                  className="cal-legend-dot"
                  style={{
                    background: TILE_PALETTES[data.theme][EVENT_STYLES[cat].colorKey].accent,
                  }}
                />
                {EVENT_STYLES[cat].label}
              </span>
            ))}
          </footer>
        </section>

        <aside className="card day-panel" aria-label="Day details">
          <header className="day-head">
            <p className="day-kicker">{dayKicker}</p>
            <h2 className="day-title display">{formatLongDate(selectedDate)}</h2>
          </header>

          <p className="day-blooms">
            <Sprout size={14} strokeWidth={2.2} aria-hidden="true" />
            {dayBloomCount > 0
              ? `${dayBloomCount} of ${data.habits.length} in bloom this day`
              : 'No blooms logged this day yet'}
          </p>

          <div className="day-section">
            <h3 className="day-subtitle">Plans</h3>
            {dayEvents.length === 0 ? (
              <p className="mini-empty">A clear, open day.</p>
            ) : (
              <ul className="day-events">
                {dayEvents.map((ev) => {
                  const st = EVENT_STYLES[ev.category];
                  const accent = TILE_PALETTES[data.theme][st.colorKey].accent;
                  return (
                    <li
                      key={ev.id}
                      className="day-event"
                      style={{ '--ev-accent': accent } as CSSProperties}
                    >
                      <span className="day-event-bar" aria-hidden="true" />
                      <span className="day-event-text">
                        <span className="day-event-title">{ev.title}</span>
                        <span className="day-event-meta">
                          {formatTime(ev.time)} · {st.label}
                        </span>
                      </span>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        onClick={() => removeEvent(ev.id)}
                        aria-label={`Delete ${ev.title}`}
                        title="Delete event"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <form className="form day-form" onSubmit={submitEvent}>
            <h3 className="day-subtitle">Add to this day</h3>
            <label className="field">
              <span className="field-label">What&rsquo;s happening?</span>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Tea with Priya"
                maxLength={60}
              />
            </label>
            <label className="field field-time">
              <span className="field-label">Time (optional)</span>
              <input
                className="input"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>
            <div className="field">
              <span className="field-label">Colour</span>
              <div className="cat-chips" role="group" aria-label="Event colour">
                {EVENT_CATEGORY_ORDER.map((cat) => {
                  const st = EVENT_STYLES[cat];
                  const accent = TILE_PALETTES[data.theme][st.colorKey].accent;
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`cat-chip ${active ? 'is-active' : ''}`}
                      style={{ '--ev-accent': accent } as CSSProperties}
                      onClick={() => setCategory(cat)}
                      aria-pressed={active}
                    >
                      <span className="cat-chip-dot" aria-hidden="true" />
                      {st.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary">
              <Plus size={15} aria-hidden="true" /> Add event
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
