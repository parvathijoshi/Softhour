import type { CategoryIconKey } from '../types';
import { dateKey } from './date';

/**
 * Read-only shapes for the parts of MoneyFlo's Firestore schema the Budget
 * mirror needs (see MoneyFlo/web/src/types.ts). Everything is normalised
 * defensively so a missing optional field never breaks the view.
 */

export type MfEntryType = 'income' | 'expense';
export type MfScope = 'me' | 'partner' | 'household';

export interface MfHousehold {
  id: string;
  baseCurrency: string;
  memberUids: string[];
  createdBy: string;
}

export interface MfMember {
  id: string;
  displayName: string;
  displayCurrency: string | null;
}

export interface MfCategory {
  id: string;
  name: string;
  emoji: string | null;
  type: MfEntryType;
  active: boolean;
  isDefault: boolean;
}

export interface MfBudget {
  id: string;
  ownerId: string;
  categoryId: string;
  month: string;
  limitMinor: number;
}

export interface MfTransaction {
  id: string;
  type: MfEntryType;
  amountMinor: number;
  /** Amount in the household's base currency (minor units). */
  baseAmountMinor: number;
  date: Date;
  categoryId: string;
  description: string;
  ownerId: string;
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asNumber = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0;

function asDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  const rec = asRecord(value);
  if (typeof rec.toDate === 'function') return (rec.toDate as () => Date)();
  if (typeof rec.seconds === 'number') return new Date(rec.seconds * 1000);
  if (typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export function normalizeHousehold(id: string, raw: unknown): MfHousehold | null {
  const r = asRecord(raw);
  if (!Object.keys(r).length) return null;
  const memberUids = Array.isArray(r.memberUids) ? r.memberUids.filter((u): u is string => typeof u === 'string') : [];
  return {
    id,
    baseCurrency: asString(r.baseCurrency) || 'CAD',
    memberUids,
    createdBy: asString(r.createdBy),
  };
}

export function normalizeMember(id: string, raw: unknown): MfMember {
  const r = asRecord(raw);
  return {
    id,
    displayName: asString(r.displayName).trim() || 'Member',
    displayCurrency: asString(r.displayCurrency) || null,
  };
}

export function normalizeCategory(id: string, raw: unknown): MfCategory {
  const r = asRecord(raw);
  return {
    id,
    name: asString(r.name).trim() || 'Category',
    emoji: asString(r.emoji) || null,
    type: r.type === 'income' ? 'income' : 'expense',
    active: r.active !== false,
    isDefault: r.isDefault === true,
  };
}

export function normalizeBudget(id: string, raw: unknown): MfBudget | null {
  const r = asRecord(raw);
  const ownerId = asString(r.ownerId);
  const categoryId = asString(r.categoryId);
  const month = asString(r.month);
  if (!ownerId || !categoryId || !month) return null;
  return { id, ownerId, categoryId, month, limitMinor: asNumber(r.limitMinor) };
}

export function normalizeTransaction(id: string, raw: unknown): MfTransaction | null {
  const r = asRecord(raw);
  const date = asDate(r.date);
  if (!date) return null;
  const baseAmountMinor = asNumber(r.baseAmountMinor) || asNumber(r.amountMinor);
  return {
    id,
    type: r.type === 'income' ? 'income' : 'expense',
    amountMinor: asNumber(r.amountMinor) || baseAmountMinor,
    baseAmountMinor,
    date,
    categoryId: asString(r.categoryId),
    description: asString(r.description).trim(),
    ownerId: asString(r.ownerId),
  };
}

const EMOJI_ICONS: Record<string, CategoryIconKey> = {
  '🛒': 'groceries',
  '🥦': 'groceries',
  '🏠': 'home',
  '🏡': 'home',
  '💡': 'home',
  '🚗': 'transport',
  '🚌': 'transport',
  '⛽': 'transport',
  '✈️': 'transport',
  '🍰': 'eating',
  '🍔': 'eating',
  '🍕': 'eating',
  '🍽️': 'eating',
  '☕': 'coffee',
  '🛍️': 'fun',
  '🎉': 'fun',
  '🎬': 'fun',
  '🎮': 'fun',
  '💊': 'health',
  '🏥': 'health',
  '🏋️': 'health',
  '📚': 'learning',
  '🎓': 'learning',
  '🎁': 'giving',
  '❤️': 'giving',
  '💰': 'income',
  '💻': 'income',
};

const NAME_ICONS: [RegExp, CategoryIconKey][] = [
  [/grocer|market|super|produce/i, 'groceries'],
  [/rent|home|house|utilit|bill|electric|internet|phone|mortgage/i, 'home'],
  [/transit|transport|fuel|gas|car|uber|bus|train|travel|parking/i, 'transport'],
  [/coffee|caf[eé]|treat|bakery|\btea\b/i, 'coffee'],
  [/\b(dining|restaurant|eat|eating|takeout|lunch|dinner|breakfast|snack|food)\b/i, 'eating'],
  [/fun|entertain|movie|game|hobby|shopping|shop|clothes/i, 'fun'],
  [/health|medical|pharm|gym|dental|doctor|fitness/i, 'health'],
  [/learn|course|book|educat|school|tuition|study/i, 'learning'],
  [/gift|donat|charit|giving/i, 'giving'],
  [/salary|income|freelance|wage|payroll|bonus/i, 'income'],
];

/** Best-fit Softhour category icon for a MoneyFlo category (emoji first, then name). */
export function iconForCategory(name: string, emoji: string | null, type: MfEntryType): CategoryIconKey {
  if (emoji) {
    const byEmoji = EMOJI_ICONS[emoji];
    if (byEmoji) return byEmoji;
  }
  for (const [pattern, icon] of NAME_ICONS) {
    if (pattern.test(name)) return icon;
  }
  return type === 'income' ? 'income' : 'home';
}

export interface MfCategoryRow {
  id: string;
  name: string;
  icon: CategoryIconKey;
  emoji: string | null;
  /** Monthly limit in major units (summed across the chosen scope). */
  limit: number;
  /** Spent in major units (for ordering). */
  spent: number;
}

export interface MfTxRow {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: MfEntryType;
  categoryId: string;
}

export interface MfBudgetMonth {
  currency: string;
  scopeLabel: string;
  /** Categories with a limit or spending in the month, biggest spend first. */
  categories: MfCategoryRow[];
  /** Scope transactions in the month, newest first. */
  transactions: MfTxRow[];
  totalBudget: number;
  spent: number;
  income: number;
}

export interface MoneyfloBudgetInput {
  household: MfHousehold;
  members: MfMember[];
  categories: MfCategory[];
  budgets: MfBudget[];
  transactions: MfTransaction[];
  scope: MfScope;
  myUid: string;
  /** YYYY-MM */
  month: string;
}

/**
 * Mirrors MoneyFlo's own budget maths (personalBudgetProgress /
 * householdBudgetProgress): budgets are per owner, per category, per month;
 * spending counts expenses in the same month, in the household base currency.
 */
export function buildMoneyfloBudget(input: MoneyfloBudgetInput): MfBudgetMonth {
  const { household, members, categories, budgets, transactions, scope, myUid, month } = input;

  const partner = members.find((m) => m.id !== myUid) ?? null;
  const owners: string[] =
    scope === 'me'
      ? [myUid]
      : scope === 'partner'
        ? partner
          ? [partner.id]
          : []
        : members.map((m) => m.id);
  const ownerSet = new Set(owners);
  const scopeLabel = scope === 'me' ? 'Me' : scope === 'partner' ? 'Partner' : 'Household';

  const limitByCat = new Map<string, number>();
  for (const budget of budgets) {
    if (budget.month !== month || !ownerSet.has(budget.ownerId)) continue;
    limitByCat.set(budget.categoryId, (limitByCat.get(budget.categoryId) ?? 0) + budget.limitMinor);
  }

  const spentByCat = new Map<string, number>();
  let spentMinor = 0;
  let incomeMinor = 0;
  const rows: MfTxRow[] = [];
  const catById = new Map(categories.map((c) => [c.id, c]));

  for (const tx of transactions) {
    if (!ownerSet.has(tx.ownerId)) continue;
    const key = dateKey(tx.date);
    if (!key.startsWith(month)) continue;
    if (tx.type === 'income') {
      incomeMinor += tx.baseAmountMinor;
    } else {
      spentMinor += tx.baseAmountMinor;
      spentByCat.set(tx.categoryId, (spentByCat.get(tx.categoryId) ?? 0) + tx.baseAmountMinor);
    }
    const catName = catById.get(tx.categoryId)?.name;
    rows.push({
      id: tx.id,
      date: key,
      description:
        tx.description ||
        catName ||
        (tx.type === 'income' ? 'Income' : 'Expense'),
      amount: tx.baseAmountMinor / 100,
      type: tx.type,
      categoryId: tx.categoryId,
    });
  }
  rows.sort((a, b) => b.date.localeCompare(a.date));

  const catIds = new Set<string>([...limitByCat.keys(), ...spentByCat.keys()]);
  const categoryRows: MfCategoryRow[] = [...catIds].map((id) => {
    const cat = catById.get(id);
    const name = cat?.name ?? 'Uncategorized';
    return {
      id,
      name,
      icon: iconForCategory(name, cat?.emoji ?? null, cat?.type ?? 'expense'),
      emoji: cat?.emoji ?? null,
      limit: (limitByCat.get(id) ?? 0) / 100,
      spent: (spentByCat.get(id) ?? 0) / 100,
    };
  });
  categoryRows.sort((a, b) => b.spent - a.spent || b.limit - a.limit || a.name.localeCompare(b.name));

  let limitTotalMinor = 0;
  for (const value of limitByCat.values()) limitTotalMinor += value;

  return {
    currency: household.baseCurrency,
    scopeLabel,
    categories: categoryRows,
    transactions: rows,
    totalBudget: limitTotalMinor / 100,
    spent: spentMinor / 100,
    income: incomeMinor / 100,
  };
}
