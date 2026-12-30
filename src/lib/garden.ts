import type { Habit, PlannerData } from '../types';
import { addDays, dateKey } from './date';

export const EPS = 1e-6;

export const GARDEN_LEVELS = [
  { at: 0, name: 'First seeds' },
  { at: 5, name: 'Sprouting' },
  { at: 15, name: 'Budding meadow' },
  { at: 30, name: 'Full bloom' },
  { at: 50, name: 'Wildflower sanctuary' },
] as const;

export type MilestoneId = 'fireflies' | 'butterflies' | 'blossom-tree' | 'lanterns';

export interface MilestoneDef {
  id: MilestoneId;
  label: string;
  hint: string;
  kind: 'blooms' | 'days';
  at: number;
}

export const GARDEN_MILESTONES: MilestoneDef[] = [
  {
    id: 'fireflies',
    label: 'Evening fireflies',
    hint: 'Show up on 4 different days',
    kind: 'days',
    at: 4,
  },
  {
    id: 'butterflies',
    label: 'Visiting butterflies',
    hint: 'Grow 10 blooms in your garden',
    kind: 'blooms',
    at: 10,
  },
  {
    id: 'blossom-tree',
    label: 'Blossom tree',
    hint: 'Grow 25 blooms in your garden',
    kind: 'blooms',
    at: 25,
  },
  {
    id: 'lanterns',
    label: 'Cabin lanterns',
    hint: 'Grow 45 blooms in your garden',
    kind: 'blooms',
    at: 45,
  },
];

export interface GardenStats {
  blooms: number;
  tendedDays: number;
  streak: number;
  bloomDays: Set<string>;
}

export type PlantStage = 0 | 1 | 2 | 3;

export const habitAmount = (
  logs: PlannerData['logs'],
  habitId: string,
  key: string,
): number => logs[habitId]?.[key] ?? 0;

export const isComplete = (habit: Habit, amount: number) =>
  amount >= habit.target - EPS;

export const habitPct = (habit: Habit, amount: number) => {
  if (habit.target <= 0) return 0;
  return Math.max(0, Math.min(1, amount / habit.target));
};

export const plantStage = (pct: number): PlantStage => {
  if (pct >= 1 - EPS) return 3;
  if (pct >= 0.5) return 2;
  if (pct > 0) return 1;
  return 0;
};

export const STAGE_LABELS: Record<PlantStage, string> = {
  0: 'A seed, waiting',
  1: 'Just sprouting',
  2: 'In bud',
  3: 'In bloom',
};

export const formatAmount = (value: number) => {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
};

export const singularize = (word: string) => {
  if (word.endsWith('sses')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
};

export const progressText = (habit: Habit, amount: number) => {
  if (habit.target === 1) {
    return isComplete(habit, amount) ? 'Done today' : 'Not yet today';
  }
  return `${formatAmount(amount)} of ${habit.target} ${habit.unit}`;
};

export const remainingText = (habit: Habit, amount: number) => {
  if (isComplete(habit, amount)) return 'Goal reached for today';
  const left = Math.max(0, habit.target - amount);
  if (habit.target === 1) return 'One small check-in to go';
  if (habit.type === 'timer') {
    const mins = Math.max(1, Math.ceil(left));
    return `${mins} ${mins === 1 ? 'minute' : 'minutes'} to go`;
  }
  const leftLabel = formatAmount(left);
  // "3 glasses to go" / "1 page to go" / "1 hour to go"
  const unit = left === 1 ? singularize(habit.unit) : habit.unit;
  return `${leftLabel} ${unit} to go`;
};

export const habitStreak = (logs: PlannerData['logs'], habit: Habit, today: Date) => {
  const doneOn = (d: Date) => {
    const v = logs[habit.id]?.[dateKey(d)] ?? 0;
    return v >= habit.target - EPS;
  };
  let cursor = doneOn(today) ? today : addDays(today, -1);
  let streak = 0;
  while (doneOn(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
};

export const gardenStats = (data: PlannerData, today: Date = new Date()): GardenStats => {
  const bloomDays = new Set<string>();
  let blooms = 0;
  for (const habit of data.habits) {
    const byDay = data.logs[habit.id];
    if (!byDay) continue;
    for (const [key, value] of Object.entries(byDay)) {
      if (value >= habit.target - EPS) {
        blooms += 1;
        bloomDays.add(key);
      }
    }
  }
  const tk = dateKey(today);
  let cursor = bloomDays.has(tk) ? today : addDays(today, -1);
  let streak = 0;
  while (bloomDays.has(dateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return { blooms, tendedDays: bloomDays.size, streak, bloomDays };
};

export interface GardenLevelInfo {
  index: number;
  name: string;
  at: number;
  next: { name: string; at: number } | null;
  pct: number;
  toNext: number;
}

export const gardenLevel = (blooms: number): GardenLevelInfo => {
  let index = 0;
  for (let i = 0; i < GARDEN_LEVELS.length; i += 1) {
    if (blooms >= GARDEN_LEVELS[i].at) index = i;
  }
  const current = GARDEN_LEVELS[index];
  const nextLevel = GARDEN_LEVELS[index + 1];
  if (!nextLevel) {
    return { index, name: current.name, at: current.at, next: null, pct: 1, toNext: 0 };
  }
  const span = nextLevel.at - current.at;
  const pct = Math.max(0, Math.min(1, (blooms - current.at) / span));
  return {
    index,
    name: current.name,
    at: current.at,
    next: { name: nextLevel.name, at: nextLevel.at },
    pct,
    toNext: Math.max(0, nextLevel.at - blooms),
  };
};

export const milestoneStatus = (stats: GardenStats) =>
  GARDEN_MILESTONES.map((m) => {
    const value = m.kind === 'blooms' ? stats.blooms : stats.tendedDays;
    return {
      ...m,
      value,
      unlocked: value >= m.at,
      pct: Math.max(0, Math.min(1, value / m.at)),
    };
  });
