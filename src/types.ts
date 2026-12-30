export type Theme = 'plum' | 'light';
export type ViewKey = 'today' | 'garden' | 'budget' | 'reading' | 'calendar';
export type SkyMood = 'morning' | 'day' | 'dusk' | 'night';
export type SkyPreference = 'auto' | SkyMood;
export type MoodKey = 'radiant' | 'calm' | 'okay' | 'tender' | 'weary';

export type IconKey =
  | 'droplet'
  | 'dumbbell'
  | 'moon'
  | 'meditation'
  | 'book'
  | 'walk'
  | 'stretch'
  | 'skincare'
  | 'journal'
  | 'focus'
  | 'vitamins'
  | 'tidy'
  | 'no-screens'
  | 'heart'
  | 'sparkles';

export type TileColorKey =
  | 'ocean'
  | 'ember'
  | 'iris'
  | 'sage'
  | 'cocoa'
  | 'moss'
  | 'rose'
  | 'orchid'
  | 'plum'
  | 'ink'
  | 'apricot'
  | 'dusk'
  | 'clay'
  | 'berry';

export interface Habit {
  id: string;
  name: string;
  icon: IconKey;
  color: TileColorKey;
  type: 'count' | 'timer';
  /** Glasses, pages, hours, or minutes for timer habits. */
  target: number;
  unit: string;
  step: number;
  addLabel: string;
  /** Bloom shape index, 0-4. */
  flower: number;
  builtin?: boolean;
}

export type CategoryIconKey =
  | 'home'
  | 'groceries'
  | 'eating'
  | 'transport'
  | 'coffee'
  | 'fun'
  | 'health'
  | 'learning'
  | 'giving'
  | 'income';

export interface BudgetCategory {
  id: string;
  name: string;
  icon: CategoryIconKey;
  limit: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'expense' | 'income';
  categoryId: string;
}

export type BookStatus = 'reading' | 'want' | 'finished';

export interface Book {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  status: BookStatus;
  cover: number;
}

export type EventCategory = 'calm' | 'together' | 'work' | 'care' | 'fun' | 'admin';

export interface CalEvent {
  id: string;
  date: string;
  /** 'HH:mm' or '' for an all-day note. */
  time: string;
  title: string;
  category: EventCategory;
}

export interface DayNote {
  mood: MoodKey | null;
  text: string;
}

export interface PlannerData {
  version: 1;
  profile: { name: string; onboarded?: boolean };
  theme: Theme;
  skyPreference: SkyPreference;
  habits: Habit[];
  logs: Record<string, Record<string, number>>;
  categories: BudgetCategory[];
  transactions: Transaction[];
  books: Book[];
  events: CalEvent[];
  notes: Record<string, DayNote>;
}
