import { useMemo, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  PenLine,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { usePlanner } from '../state/planner';
import { addDays, dateKey, formatTime, parseKey, relativeDayLabel } from '../lib/date';
import { EVENT_STYLES, MOODS, TILE_PALETTES } from '../lib/theme';
import { MOOD_ICONS } from '../lib/icons';
import { makeMoney } from '../lib/money';
import { buildMoneyfloBudget } from '../lib/moneyflo';
import { useMoneyflo } from '../state/moneyflo';
import { BookCover } from './BookCover';

interface MiniCardProps {
  title: string;
  icon: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
  className?: string;
}

function MiniCard({ title, icon: Icon, actionLabel, onAction, children, className = '' }: MiniCardProps) {
  return (
    <section className={`card mini-card ${className}`}>
      <header className="mini-head">
        <h3 className="mini-title">
          <Icon size={15} strokeWidth={2} aria-hidden="true" />
          {title}
        </h3>
        {onAction && actionLabel && (
          <button type="button" className="mini-link" onClick={onAction}>
            {actionLabel}
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        )}
      </header>
      {children}
    </section>
  );
}

export function UpNextCard() {
  const { data, today, todayStr, setView } = usePlanner();
  const upcoming = useMemo(
    () =>
      data.events
        .filter((e) => e.date >= todayStr)
        .sort((a, b) => (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')))
        .slice(0, 3),
    [data.events, todayStr],
  );

  return (
    <MiniCard title="Up next" icon={CalendarDays} actionLabel="Calendar" onAction={() => setView('calendar')}>
      {upcoming.length === 0 ? (
        <p className="mini-empty">Nothing planned — a wide-open page.</p>
      ) : (
        <ul className="upnext-list">
          {upcoming.map((ev) => {
            const d = parseKey(ev.date);
            const accent = TILE_PALETTES[data.theme][EVENT_STYLES[ev.category].colorKey].accent;
            return (
              <li key={ev.id} className="upnext-row">
                <span className="date-chip" style={{ '--chip-accent': accent } as CSSProperties}>
                  <strong>{d.getDate()}</strong>
                  <span>{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
                </span>
                <span className="upnext-text">
                  <span className="upnext-title">{ev.title}</span>
                  <span className="upnext-meta">
                    {relativeDayLabel(ev.date, today)} · {formatTime(ev.time)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </MiniCard>
  );
}

export function ReadingMini() {
  const { data, setView } = usePlanner();
  const book = data.books.find((b) => b.status === 'reading');
  const pct = book ? Math.min(1, book.currentPage / book.totalPages) : 0;

  return (
    <MiniCard title="On your nightstand" icon={BookOpen} actionLabel="Reading list" onAction={() => setView('reading')}>
      {book ? (
        <div className="mini-book">
          <BookCover book={book} size="sm" />
          <div className="mini-book-info">
            <p className="mini-book-title display">{book.title}</p>
            <p className="mini-book-author">{book.author}</p>
            <div className="meter" aria-hidden="true">
              <span className="meter-fill" style={{ width: `${pct * 100}%` }} />
            </div>
            <p className="mini-book-caption">
              {book.currentPage} of {book.totalPages} pages
            </p>
          </div>
        </div>
      ) : (
        <p className="mini-empty">Nothing on the nightstand yet — pick a book for later.</p>
      )}
    </MiniCard>
  );
}

export function BudgetMini() {
  const { data, today, setView } = usePlanner();
  const mf = useMoneyflo();
  const mk = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  // The same live MoneyFlo mirror the Budget view uses, for this month.
  const mfMonth = useMemo(() => {
    if (mf.status !== 'ready' || !mf.household || !mf.user) return null;
    return buildMoneyfloBudget({
      household: mf.household,
      members: mf.members,
      categories: mf.categories,
      budgets: mf.budgets,
      transactions: mf.transactions,
      scope: mf.scope,
      myUid: mf.user.uid,
      month: mk,
    });
  }, [mf.status, mf.household, mf.members, mf.categories, mf.budgets, mf.transactions, mf.scope, mf.user, mk]);

  const currency = mfMonth ? mfMonth.currency : 'USD';
  const { money, money0, moneyAuto } = useMemo(() => makeMoney(currency), [currency]);

  const spent = mfMonth
    ? mfMonth.spent
    : data.transactions
        .filter((t) => t.type === 'expense' && t.date.startsWith(mk))
        .reduce((sum, t) => sum + t.amount, 0);
  const budget = mfMonth
    ? mfMonth.totalBudget
    : data.categories.reduce((sum, c) => sum + c.limit, 0);
  const remaining = budget - spent;
  const pct = budget > 0 ? Math.max(0, Math.min(1, spent / budget)) : 0;

  return (
    <MiniCard title="This month" icon={Wallet} actionLabel="Budget" onAction={() => setView('budget')} className="mini-budget">
      <div className="mini-budget-body">
        <p className="stat-label">{remaining >= 0 ? 'Left in budget' : 'Over budget'}</p>
        <p className="mini-budget-value">{remaining >= 0 ? moneyAuto(remaining) : `−${moneyAuto(Math.abs(remaining))}`}</p>
        <div className="meter" aria-hidden="true">
          <span className="meter-fill" style={{ width: `${pct * 100}%` }} />
        </div>
        <p className="mini-budget-caption">
          {money(spent)} spent of {money0(budget)}
          {mfMonth ? ' · MoneyFlo' : ''}
        </p>
      </div>
    </MiniCard>
  );
}

export function NoteCard() {
  const { data, today, todayStr, setNote } = usePlanner();
  const note = data.notes[todayStr] ?? { mood: null, text: '' };
  const yesterday = data.notes[dateKey(addDays(today, -1))];
  const moodLabel = MOODS.find((m) => m.key === note.mood)?.label;

  return (
    <MiniCard title="Today's note" icon={PenLine} className="mini-note">
      <div className="mood-row" role="group" aria-label="How today feels">
        {MOODS.map((m) => {
          const MoodIcon = MOOD_ICONS[m.key];
          const selected = note.mood === m.key;
          return (
            <button
              key={m.key}
              type="button"
              className={`mood-btn ${selected ? 'is-active' : ''}`}
              onClick={() => setNote(todayStr, { mood: selected ? null : m.key })}
              aria-pressed={selected}
              aria-label={m.label}
              title={m.label}
            >
              <MoodIcon size={16} aria-hidden="true" />
            </button>
          );
        })}
        <span className="mood-label">{moodLabel ?? 'How do you feel?'}</span>
      </div>
      <label className="sr-only" htmlFor="today-note">
        Today's note
      </label>
      <textarea
        id="today-note"
        className="note-input"
        value={note.text}
        onChange={(e) => setNote(todayStr, { text: e.target.value })}
        placeholder="One soft line about today…"
        rows={2}
        maxLength={400}
      />
      {!note.text.trim() && yesterday?.text && (
        <p className="note-yesterday">Yesterday: “{yesterday.text}”</p>
      )}
    </MiniCard>
  );
}
