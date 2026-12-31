import { useMemo, useState, type FormEvent } from 'react';
import {
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { usePlanner, type NewTransactionInput } from '../state/planner';
import { useMoneyflo } from '../state/moneyflo';
import type { BudgetCategory } from '../types';
import { CATEGORY_ICONS } from '../lib/icons';
import { makeMoney } from '../lib/money';
import { buildMoneyfloBudget } from '../lib/moneyflo';
import { MONEYFLO_URL, MoneyfloStrip } from '../components/MoneyfloStrip';
import {
  dateKey,
  daysInMonth,
  formatMonthYear,
  formatShort,
  MONTHS_LONG,
  pad2,
} from '../lib/date';
import { Modal } from '../components/Modal';

interface AddTransactionModalProps {
  categories: BudgetCategory[];
  defaultDate: string;
  onAdd: (input: NewTransactionInput) => void;
  onClose: () => void;
}

function AddTransactionModal({ categories, defaultDate, onAdd, onClose }: AddTransactionModalProps) {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [date, setDate] = useState(defaultDate);
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    if (!date) {
      setError('Pick a date for this entry.');
      return;
    }
    onAdd({ date, description, amount: value, type, categoryId });
    onClose();
  };

  return (
    <Modal title="Add an entry" subtitle="Every number is just information, kindly kept." onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <span className="field-label">Kind</span>
          <div className="seg" role="group" aria-label="Entry kind">
            <button
              type="button"
              className={`seg-btn ${type === 'expense' ? 'is-active' : ''}`}
              onClick={() => setType('expense')}
              aria-pressed={type === 'expense'}
            >
              Expense
            </button>
            <button
              type="button"
              className={`seg-btn ${type === 'income' ? 'is-active' : ''}`}
              onClick={() => setType('income')}
              aria-pressed={type === 'income'}
            >
              Income
            </button>
          </div>
        </div>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Amount</span>
            <span className="input-money">
              <span aria-hidden="true">$</span>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                autoFocus
              />
            </span>
          </label>
          <label className="field">
            <span className="field-label">Date</span>
            <input
              className="input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Description</span>
          <input
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={type === 'income' ? 'e.g. Freelance project' : 'e.g. Weekly shop'}
            maxLength={60}
          />
        </label>

        {type === 'expense' && (
          <label className="field">
            <span className="field-label">Category</span>
            <select
              className="input"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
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
            Add entry
          </button>
        </div>
      </form>
    </Modal>
  );
}

type BudgetRow = BudgetCategory & { emoji?: string | null };

export function BudgetView() {
  const { data, today, addTransaction, removeTransaction, setCategoryLimit } = usePlanner();
  const mf = useMoneyflo();
  const [month, setMonth] = useState(() => ({ y: today.getFullYear(), m: today.getMonth() }));
  const [addOpen, setAddOpen] = useState(false);
  const [editLimits, setEditLimits] = useState(false);

  const mk = `${month.y}-${pad2(month.m + 1)}`;

  // When MoneyFlo is connected, the view mirrors the household's live budget
  // for the chosen scope and month instead of the planner's local sample data.
  const mfReady = mf.status === 'ready' && mf.household !== null && mf.user !== null;
  const mfMonth = useMemo(() => {
    if (!mfReady || !mf.household || !mf.user) return null;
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
  }, [mfReady, mf.household, mf.members, mf.categories, mf.budgets, mf.transactions, mf.scope, mf.user, mk]);

  const currency = mfMonth ? mfMonth.currency : 'USD';
  const { money, money0, moneyAuto } = useMemo(() => makeMoney(currency), [currency]);

  const categories: BudgetRow[] = mfMonth ? mfMonth.categories : data.categories;
  const monthTx = mfMonth ? mfMonth.transactions : data.transactions.filter((t) => t.date.startsWith(mk));
  const expenses = monthTx.filter((t) => t.type === 'expense');
  const incomes = monthTx.filter((t) => t.type === 'income');

  const spent = expenses.reduce((sum, t) => sum + t.amount, 0);
  const income = incomes.reduce((sum, t) => sum + t.amount, 0);
  const totalBudget = categories.reduce((sum, c) => sum + c.limit, 0);
  const remaining = totalBudget - spent;

  const isCurrentMonth = month.y === today.getFullYear() && month.m === today.getMonth();
  const dim = daysInMonth(month.y, month.m);
  const daysLeft = isCurrentMonth ? dim - today.getDate() + 1 : 0;
  const safePerDay = isCurrentMonth && daysLeft > 0 ? Math.max(0, remaining) / daysLeft : null;

  const spentByCat: Record<string, number> = {};
  for (const t of expenses) {
    spentByCat[t.categoryId] = (spentByCat[t.categoryId] ?? 0) + t.amount;
  }

  const txSorted = [...monthTx].sort((a, b) => b.date.localeCompare(a.date));
  const monthName = MONTHS_LONG[month.m];

  const shiftMonth = (delta: number) =>
    setMonth(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const goToday = () => setMonth({ y: today.getFullYear(), m: today.getMonth() });

  const defaultDate = isCurrentMonth ? dateKey(today) : `${mk}-01`;

  const handleAdd = (input: NewTransactionInput) => {
    addTransaction(input);
    const [yy, mm] = input.date.split('-').map(Number);
    if (Number.isFinite(yy) && Number.isFinite(mm)) setMonth({ y: yy, m: mm - 1 });
  };

  return (
    <div className="view-stack">
      <header className="view-head">
        <div>
          <h1 className="view-title display">Budget</h1>
          <p className="view-sub">A gentle month at a glance — no spreadsheets required.</p>
        </div>
        <div className="view-actions">
          <div className="month-switch" role="group" aria-label="Choose month">
            <button
              type="button"
              className="icon-btn"
              onClick={() => shiftMonth(-1)}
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
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
          {!isCurrentMonth && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={goToday}>
              This month
            </button>
          )}
          {!mfMonth && (
            <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Plus size={16} aria-hidden="true" /> Add transaction
            </button>
          )}
        </div>
      </header>

      <MoneyfloStrip />

      <section className="kpi-row" aria-label="Month summary">
        <div className="card kpi kpi-hero">
          <p className="stat-label">{remaining >= 0 ? 'Left in budget' : 'Over budget'}</p>
          <p className={`kpi-hero-value ${remaining < 0 ? 'is-over' : ''}`}>
            {remaining >= 0 ? money(remaining) : `−${money(Math.abs(remaining))}`}
          </p>
          <p className="kpi-sub">of {money0(totalBudget)} planned for {monthName}</p>
        </div>
        <div className="card kpi">
          <p className="stat-label">Spent</p>
          <p className="kpi-value">{money(spent)}</p>
          <p className="kpi-sub">
            {expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}{' '}
            {isCurrentMonth ? 'this month' : `in ${monthName}`}
          </p>
        </div>
        <div className="card kpi">
          <p className="stat-label">Income</p>
          <p className="kpi-value">{money(income)}</p>
          <p className="kpi-sub">
            {incomes.length > 0
              ? `${incomes.length} ${incomes.length === 1 ? 'source' : 'sources'} ${
                  isCurrentMonth ? 'this month' : `in ${monthName}`
                }`
              : 'nothing logged yet'}
          </p>
        </div>
        <div className="card kpi">
          <p className="stat-label">Safe to spend</p>
          <p className="kpi-value">
            {safePerDay != null ? (
              <>
                {moneyAuto(Math.floor(safePerDay * 100) / 100)}
                <span className="kpi-unit"> / day</span>
              </>
            ) : (
              '—'
            )}
          </p>
          <p className="kpi-sub">
            {safePerDay != null
              ? `for the last ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} of the month`
              : 'pick this month to see a daily pace'}
          </p>
        </div>
      </section>

      <div className="budget-grid">
        <section className="card budget-main" aria-label="Spending by category">
          <header className="card-head">
            <div>
              <h2 className="card-title display">Where it goes</h2>
              <p className="card-sub">
                {mfMonth
                  ? `Live from MoneyFlo — ${mfMonth.scopeLabel === 'Household' ? 'the household' : mfMonth.scopeLabel} · ${currency}`
                  : 'Spent against each category’s limit'}
              </p>
            </div>
            {!mfMonth && (
              <button
                type="button"
                className={`btn btn-ghost btn-sm ${editLimits ? 'is-on' : ''}`}
                onClick={() => setEditLimits((v) => !v)}
                aria-pressed={editLimits}
              >
                {editLimits ? (
                  <>
                    <Check size={14} aria-hidden="true" /> Done
                  </>
                ) : (
                  <>
                    <Pencil size={13} aria-hidden="true" /> Edit limits
                  </>
                )}
              </button>
            )}
          </header>

          {mfMonth && categories.length === 0 ? (
            <div className="empty">
              <p className="empty-title display">Nothing budgeted yet in MoneyFlo.</p>
              <p className="empty-text">
                Set a monthly budget or add an expense in MoneyFlo for {monthName} and it will
                show up here right away.
              </p>
              <a className="btn btn-primary btn-sm" href={MONEYFLO_URL} target="_blank" rel="noreferrer">
                Open MoneyFlo <ExternalLink size={13} aria-hidden="true" />
              </a>
            </div>
          ) : (
          <ul className="meter-list">
            {categories.map((cat) => {
              const catSpent = spentByCat[cat.id] ?? 0;
              const limit = cat.limit;
              const ratio = limit > 0 ? catSpent / limit : catSpent > 0 ? 1.2 : 0;
              const over = catSpent > limit + 0.005;
              const near = !over && ratio >= 0.8;
              const fillPct = Math.max(0, Math.min(1, ratio));
              const left = limit - catSpent;
              const pctLabel = Math.round(ratio * 100);
              const CatIcon = CATEGORY_ICONS[cat.icon];

              return (
                <li
                  key={cat.id}
                  className={`meter-row ${near ? 'is-near' : ''} ${over ? 'is-over' : ''}`}
                >
                  <div className="meter-row-top">
                    <span className="cat-name">
                      <span className="cat-icon" aria-hidden="true">
                        {mfMonth && cat.emoji ? <span className="cat-emoji">{cat.emoji}</span> : <CatIcon size={15} strokeWidth={1.9} />}
                      </span>
                      {cat.name}
                    </span>
                    <span className="cat-figure">
                      <strong>{money(catSpent)}</strong>
                      {editLimits ? (
                        <label className="limit-edit">
                          <span className="sr-only">{cat.name} monthly limit in dollars</span>
                          <span aria-hidden="true">of $</span>
                          <input
                            type="number"
                            min={0}
                            step={10}
                            value={limit}
                            onChange={(e) => setCategoryLimit(cat.id, Number(e.target.value))}
                          />
                        </label>
                      ) : (
                        <span className="cat-limit"> of {money0(limit)}</span>
                      )}
                    </span>
                  </div>

                  <div
                    className="bar-hit"
                    tabIndex={0}
                    role="img"
                    aria-label={`${cat.name}: ${money(catSpent)} spent of ${money0(limit)} limit, ${pctLabel} percent`}
                  >
                    <div className="meter" aria-hidden="true">
                      <span className="meter-fill" style={{ width: `${fillPct * 100}%` }} />
                    </div>
                    <span className="bar-tip" aria-hidden="true">
                      {money(catSpent)} spent ·{' '}
                      {left >= 0 ? `${money(left)} left` : `${money(-left)} over`} · {pctLabel}%
                    </span>
                  </div>

                  {(near || over) && (
                    <p className="meter-status">
                      {over ? (
                        <>
                          <CircleAlert size={13} aria-hidden="true" /> Over budget by {money(-left)}
                        </>
                      ) : (
                        <>
                          <TriangleAlert size={13} aria-hidden="true" /> Near limit — {money(left)} left
                        </>
                      )}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          )}
        </section>

        <section className="card budget-activity" aria-label="Recent activity">
          <header className="card-head">
            <div>
              <h2 className="card-title display">Recent activity</h2>
              <p className="card-sub">
                {monthTx.length} {monthTx.length === 1 ? 'entry' : 'entries'} in {monthName}
              </p>
            </div>
          </header>

          {txSorted.length === 0 ? (
            mfMonth ? (
              <div className="empty empty-sm">
                <p className="empty-title display">A quiet month in MoneyFlo.</p>
                <p className="empty-text">
                  Expenses and income you record in MoneyFlo for {monthName} will appear here.
                </p>
                <a className="btn btn-primary btn-sm" href={MONEYFLO_URL} target="_blank" rel="noreferrer">
                  Open MoneyFlo <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            ) : (
              <div className="empty empty-sm">
                <p className="empty-title display">A quiet month so far.</p>
                <p className="empty-text">Add an expense or some income to begin.</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setAddOpen(true)}>
                  <Plus size={14} aria-hidden="true" /> Add transaction
                </button>
              </div>
            )
          ) : (
            <ul className="tx-list">
              {txSorted.map((t) => {
                const isIncome = t.type === 'income';
                const cat = isIncome ? null : categories.find((c) => c.id === t.categoryId);
                const TxIcon = isIncome ? Banknote : CATEGORY_ICONS[cat?.icon ?? 'home'];
                const meta = isIncome ? 'Income' : (cat?.name ?? 'Other');
                return (
                  <li key={t.id} className="tx-row">
                    <span className={`tx-icon ${isIncome ? 'is-income' : ''}`} aria-hidden="true">
                      <TxIcon size={16} strokeWidth={1.9} />
                    </span>
                    <span className="tx-text">
                      <span className="tx-desc">{t.description}</span>
                      <span className="tx-meta">
                        {meta} · {formatShort(t.date)}
                      </span>
                    </span>
                    <span className={`tx-amount ${isIncome ? 'is-income' : ''}`}>
                      {isIncome ? '+' : '−'}
                      {money(t.amount)}
                    </span>
                    {!mfMonth && (
                      <button
                        type="button"
                        className="tx-del"
                        onClick={() => removeTransaction(t.id)}
                        aria-label={`Delete ${t.description}`}
                        title="Delete entry"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {addOpen && (
        <AddTransactionModal
          categories={data.categories}
          defaultDate={defaultDate}
          onAdd={handleAdd}
          onClose={() => setAddOpen(false)}
        />
      )}
    </div>
  );
}
