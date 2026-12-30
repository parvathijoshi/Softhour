import type {
  Book,
  BudgetCategory,
  CalEvent,
  Habit,
  PlannerData,
  Transaction,
} from '../types';
import { addDays, dateKey, daysInMonth } from '../lib/date';

export const DEFAULT_NAME = 'Maya';

export const BUILTIN_HABITS: Habit[] = [
  {
    id: 'h-water',
    name: 'Drink water',
    icon: 'droplet',
    color: 'ocean',
    type: 'count',
    target: 8,
    unit: 'glasses',
    step: 1,
    addLabel: 'Add a glass',
    flower: 0,
    builtin: true,
  },
  {
    id: 'h-gym',
    name: 'Gym / workout',
    icon: 'dumbbell',
    color: 'ember',
    type: 'timer',
    target: 45,
    unit: 'min',
    step: 5,
    addLabel: 'Start timer',
    flower: 1,
    builtin: true,
  },
  {
    id: 'h-sleep',
    name: 'Sleep',
    icon: 'moon',
    color: 'iris',
    type: 'count',
    target: 8,
    unit: 'hours',
    step: 1,
    addLabel: 'Log an hour',
    flower: 2,
    builtin: true,
  },
  {
    id: 'h-meditation',
    name: 'Meditation',
    icon: 'meditation',
    color: 'sage',
    type: 'timer',
    target: 10,
    unit: 'min',
    step: 5,
    addLabel: 'Start timer',
    flower: 1,
    builtin: true,
  },
  {
    id: 'h-read',
    name: 'Read',
    icon: 'book',
    color: 'cocoa',
    type: 'count',
    target: 20,
    unit: 'pages',
    step: 5,
    addLabel: 'Read 5 pages',
    flower: 4,
    builtin: true,
  },
  {
    id: 'h-walk',
    name: 'Walk',
    icon: 'walk',
    color: 'moss',
    type: 'count',
    target: 8,
    unit: 'k steps',
    step: 1,
    addLabel: 'Add 1k steps',
    flower: 0,
    builtin: true,
  },
  {
    id: 'h-stretch',
    name: 'Stretch',
    icon: 'stretch',
    color: 'rose',
    type: 'timer',
    target: 10,
    unit: 'min',
    step: 5,
    addLabel: 'Start timer',
    flower: 3,
    builtin: true,
  },
  {
    id: 'h-skincare',
    name: 'Skincare',
    icon: 'skincare',
    color: 'orchid',
    type: 'count',
    target: 2,
    unit: 'times',
    step: 1,
    addLabel: 'Log a ritual',
    flower: 2,
    builtin: true,
  },
  {
    id: 'h-journal',
    name: 'Journal',
    icon: 'journal',
    color: 'plum',
    type: 'count',
    target: 1,
    unit: 'entry',
    step: 1,
    addLabel: 'Mark as written',
    flower: 4,
    builtin: true,
  },
  {
    id: 'h-deep-work',
    name: 'Deep work',
    icon: 'focus',
    color: 'ink',
    type: 'timer',
    target: 50,
    unit: 'min',
    step: 10,
    addLabel: 'Start timer',
    flower: 3,
    builtin: true,
  },
  {
    id: 'h-vitamins',
    name: 'Vitamins',
    icon: 'vitamins',
    color: 'apricot',
    type: 'count',
    target: 2,
    unit: 'doses',
    step: 1,
    addLabel: 'Take a dose',
    flower: 0,
    builtin: true,
  },
  {
    id: 'h-tidy',
    name: 'Tidy for 10',
    icon: 'tidy',
    color: 'dusk',
    type: 'timer',
    target: 10,
    unit: 'min',
    step: 5,
    addLabel: 'Start timer',
    flower: 1,
    builtin: true,
  },
  {
    id: 'h-no-screens',
    name: 'No screens after 10',
    icon: 'no-screens',
    color: 'clay',
    type: 'count',
    target: 1,
    unit: 'evening',
    step: 1,
    addLabel: 'Mark as done',
    flower: 3,
    builtin: true,
  },
  {
    id: 'h-call',
    name: 'Call someone you love',
    icon: 'heart',
    color: 'berry',
    type: 'count',
    target: 1,
    unit: 'call',
    step: 1,
    addLabel: 'Mark as called',
    flower: 4,
    builtin: true,
  },
];

export const SEED_CATEGORIES: BudgetCategory[] = [
  { id: 'home', name: 'Home & bills', icon: 'home', limit: 1320 },
  { id: 'groceries', name: 'Groceries', icon: 'groceries', limit: 480 },
  { id: 'eating', name: 'Eating out', icon: 'eating', limit: 160 },
  { id: 'transport', name: 'Transport', icon: 'transport', limit: 120 },
  { id: 'coffee', name: 'Coffee & treats', icon: 'coffee', limit: 60 },
  { id: 'fun', name: 'Fun', icon: 'fun', limit: 100 },
  { id: 'health', name: 'Health', icon: 'health', limit: 90 },
  { id: 'learning', name: 'Learning', icon: 'learning', limit: 80 },
  { id: 'giving', name: 'Giving', icon: 'giving', limit: 50 },
];

export function createSeed(now: Date = new Date()): PlannerData {
  const y = now.getFullYear();
  const m = now.getMonth();
  const dim = daysInMonth(y, m);

  const dayOf = (day: number) =>
    dateKey(new Date(y, m, Math.min(Math.max(1, day), dim)));

  const offsetOf = (offset: number) => {
    const target = addDays(now, offset);
    if (target.getFullYear() !== y || target.getMonth() !== m) {
      return dateKey(new Date(y, m, 1));
    }
    return dateKey(target);
  };

  const prevMonthDay = (day: number) => {
    const py = m === 0 ? y - 1 : y;
    const pm = m === 0 ? 11 : m - 1;
    const pdim = daysInMonth(py, pm);
    return dateKey(new Date(py, pm, Math.min(day, pdim)));
  };

  // ---- habit logs: a soft six-day streak with three blooms today ----
  const logs: PlannerData['logs'] = {};
  const put = (habitId: string, offset: number, value: number) => {
    const key = dateKey(addDays(now, offset));
    logs[habitId] = logs[habitId] ?? {};
    logs[habitId][key] = value;
  };

  // today (3 of 14 in bloom; Drink water sits at 5 of 8, just like the reel)
  put('h-water', 0, 5);
  put('h-gym', 0, 18);
  put('h-sleep', 0, 8);
  put('h-meditation', 0, 10);
  put('h-read', 0, 10);
  put('h-walk', 0, 4);
  put('h-skincare', 0, 1);
  put('h-journal', 0, 1);
  put('h-deep-work', 0, 25);
  put('h-vitamins', 0, 1);

  // yesterday
  put('h-water', -1, 8);
  put('h-sleep', -1, 8);
  put('h-meditation', -1, 10);
  put('h-read', -1, 20);

  // two days ago
  put('h-sleep', -2, 8);
  put('h-meditation', -2, 10);
  put('h-journal', -2, 1);
  put('h-walk', -2, 8);
  put('h-water', -2, 4);
  put('h-skincare', -2, 1);

  // three days ago
  put('h-sleep', -3, 8);
  put('h-water', -3, 8);
  put('h-meditation', -3, 10);
  put('h-gym', -3, 45);
  put('h-read', -3, 20);

  // four days ago
  put('h-sleep', -4, 8);
  put('h-water', -4, 8);
  put('h-journal', -4, 1);
  put('h-skincare', -4, 2);
  put('h-deep-work', -4, 50);
  put('h-read', -4, 10);

  // five days ago
  put('h-sleep', -5, 8);
  put('h-water', -5, 8);
  put('h-meditation', -5, 10);
  put('h-read', -5, 20);
  put('h-tidy', -5, 10);

  // ---- budget ----
  const tx = (
    id: string,
    date: string,
    description: string,
    categoryId: string,
    amount: number,
    type: Transaction['type'] = 'expense',
  ): Transaction => ({ id, date, description, categoryId, amount, type });

  const transactions: Transaction[] = [
    // this month
    tx('t-salary', dayOf(1), 'Salary', 'income', 4200, 'income'),
    tx('t-freelance', offsetOf(-5), 'Freelance project', 'income', 380, 'income'),
    tx('t-rent', dayOf(1), 'Rent', 'home', 1100),
    tx('t-internet', dayOf(2), 'Internet', 'home', 65),
    tx('t-hydro', offsetOf(-3), 'Hydro bill', 'home', 92),
    tx('t-groceries-1', offsetOf(-1), 'Weekly shop', 'groceries', 92.1),
    tx('t-groceries-2', offsetOf(-4), 'FreshCo run', 'groceries', 86.4),
    tx('t-groceries-3', offsetOf(-7), 'Farmers market', 'groceries', 34.2),
    tx('t-groceries-4', offsetOf(-10), 'Corner store', 'groceries', 18.75),
    tx('t-eating-1', offsetOf(-2), 'Ramen with Noor', 'eating', 42),
    tx('t-eating-2', offsetOf(-6), 'Sunday brunch', 'eating', 31.5),
    tx('t-transport-1', offsetOf(-12), 'Transit pass', 'transport', 78),
    tx('t-transport-2', offsetOf(-5), 'Taxi home', 'transport', 16.4),
    tx('t-coffee-1', offsetOf(0), 'Latte + croissant', 'coffee', 9.5),
    tx('t-coffee-2', offsetOf(-3), 'Coffee with Sam', 'coffee', 6.25),
    tx('t-coffee-3', offsetOf(-8), 'Bakery box', 'coffee', 14),
    tx('t-fun-1', offsetOf(-2), 'Cinema tickets', 'fun', 28),
    tx('t-fun-2', offsetOf(-9), 'Pottery class', 'fun', 45),
    tx('t-fun-3', offsetOf(-11), 'Vinyl order', 'fun', 40),
    tx('t-health-1', offsetOf(-6), 'Pharmacy', 'health', 18.4),
    tx('t-health-2', offsetOf(-12), 'Vitamins refill', 'health', 21),
    tx('t-learning-1', offsetOf(-4), 'Bookshop — Piranesi', 'learning', 19.8),
    tx('t-giving-1', offsetOf(-7), 'Food bank', 'giving', 25),
    // last month, so the month switcher has somewhere to go
    tx('t-p-salary', prevMonthDay(1), 'Salary', 'income', 4200, 'income'),
    tx('t-p-rent', prevMonthDay(1), 'Rent', 'home', 1100),
    tx('t-p-internet', prevMonthDay(2), 'Internet', 'home', 65),
    tx('t-p-transport', prevMonthDay(2), 'Transit pass', 'transport', 78),
    tx('t-p-groceries', prevMonthDay(8), 'Groceries', 'groceries', 362.4),
    tx('t-p-giving', prevMonthDay(10), 'Food bank', 'giving', 25),
    tx('t-p-eating', prevMonthDay(14), 'Eating out', 'eating', 128.2),
    tx('t-p-hydro', prevMonthDay(15), 'Hydro bill', 'home', 88),
    tx('t-p-coffee', prevMonthDay(18), 'Coffee & treats', 'coffee', 41.3),
    tx('t-p-fun', prevMonthDay(20), 'Fun', 'fun', 64),
    tx('t-p-health', prevMonthDay(22), 'Health', 'health', 35),
    tx('t-p-learning', prevMonthDay(24), 'Bookshop', 'learning', 42),
  ];

  // ---- reading list ----
  const books: Book[] = [
    {
      id: 'b-overstory',
      title: 'The Overstory',
      author: 'Richard Powers',
      totalPages: 502,
      currentPage: 214,
      status: 'reading',
      cover: 0,
    },
    {
      id: 'b-psalm',
      title: 'A Psalm for the Wild-Built',
      author: 'Becky Chambers',
      totalPages: 160,
      currentPage: 48,
      status: 'reading',
      cover: 1,
    },
    {
      id: 'b-creative-act',
      title: 'The Creative Act',
      author: 'Rick Rubin',
      totalPages: 432,
      currentPage: 0,
      status: 'want',
      cover: 2,
    },
    {
      id: 'b-braiding',
      title: 'Braiding Sweetgrass',
      author: 'Robin Wall Kimmerer',
      totalPages: 408,
      currentPage: 0,
      status: 'want',
      cover: 4,
    },
    {
      id: 'b-piranesi',
      title: 'Piranesi',
      author: 'Susanna Clarke',
      totalPages: 272,
      currentPage: 272,
      status: 'finished',
      cover: 3,
    },
    {
      id: 'b-coffee',
      title: 'Before the Coffee Gets Cold',
      author: 'Toshikazu Kawaguchi',
      totalPages: 213,
      currentPage: 213,
      status: 'finished',
      cover: 5,
    },
  ];

  // ---- calendar ----
  const rel = (offset: number) => dateKey(addDays(now, offset));
  const events: CalEvent[] = [
    { id: 'e-dentist', date: rel(-4), time: '14:00', title: 'Dentist', category: 'care' },
    { id: 'e-yoga', date: rel(-1), time: '07:30', title: 'Morning yoga', category: 'calm' },
    { id: 'e-stretch', date: rel(0), time: '19:30', title: 'Evening stretch', category: 'calm' },
    { id: 'e-mom-call', date: rel(0), time: '20:00', title: 'Call Mom', category: 'care' },
    { id: 'e-noor', date: rel(1), time: '19:00', title: 'Dinner with Noor', category: 'together' },
    { id: 'e-pottery', date: rel(2), time: '18:30', title: 'Pottery class', category: 'fun' },
    { id: 'e-bookclub', date: rel(4), time: '18:30', title: 'Book club — Piranesi', category: 'together' },
    { id: 'e-savings', date: rel(6), time: '09:00', title: 'Savings transfer', category: 'admin' },
    { id: 'e-birthday', date: rel(7), time: '', title: "Mom's birthday", category: 'care' },
    { id: 'e-market', date: rel(9), time: '11:00', title: 'Winter market with Sam', category: 'fun' },
    { id: 'e-sprint', date: rel(12), time: '10:00', title: 'Deep work sprint', category: 'work' },
    { id: 'e-movie', date: rel(15), time: '20:00', title: 'Movie night', category: 'fun' },
  ];

  return {
    version: 1,
    profile: { name: DEFAULT_NAME, onboarded: false },
    theme: 'plum',
    skyPreference: 'auto',
    habits: BUILTIN_HABITS.map((h) => ({ ...h })),
    logs,
    categories: SEED_CATEGORIES.map((c) => ({ ...c })),
    transactions,
    books,
    events,
    notes: {
      [dateKey(addDays(now, -1))]: {
        mood: 'calm',
        text: 'Walked home the long way. The air smelled like snow.',
      },
    },
  };
}

/** A clean planner for real use: no sample habits, logs, money, books or events. */
export function createBlank(
  name: string,
  theme: PlannerData['theme'] = 'plum',
  skyPreference: PlannerData['skyPreference'] = 'auto',
): PlannerData {
  return {
    version: 1,
    profile: { name: name.trim().slice(0, 24) || 'friend', onboarded: true },
    theme,
    skyPreference,
    habits: [],
    logs: {},
    categories: SEED_CATEGORIES.map((c) => ({ ...c, limit: 0 })),
    transactions: [],
    books: [],
    events: [],
    notes: {},
  };
}
