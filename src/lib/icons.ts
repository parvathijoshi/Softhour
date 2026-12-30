import {
  Banknote,
  BookOpen,
  Bus,
  Cloud,
  CloudMoon,
  CloudRain,
  CloudSun,
  Coffee,
  Droplet,
  Dumbbell,
  Flower2,
  Footprints,
  Gamepad2,
  GraduationCap,
  HandHeart,
  Heart,
  HeartPulse,
  House,
  Lamp,
  Laptop,
  Moon,
  MoonStar,
  PenLine,
  PersonStanding,
  Pill,
  ShoppingBasket,
  Sparkles,
  Sun,
  TreeDeciduous,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import type { MilestoneId } from './garden';
import type { CategoryIconKey, IconKey, MoodKey } from '../types';

export const HABIT_ICONS: Record<IconKey, LucideIcon> = {
  droplet: Droplet,
  dumbbell: Dumbbell,
  moon: Moon,
  meditation: Flower2,
  book: BookOpen,
  walk: Footprints,
  stretch: PersonStanding,
  skincare: Sparkles,
  journal: PenLine,
  focus: Laptop,
  vitamins: Pill,
  tidy: House,
  'no-screens': MoonStar,
  heart: Heart,
  sparkles: Sparkles,
};

export const CATEGORY_ICONS: Record<CategoryIconKey, LucideIcon> = {
  home: House,
  groceries: ShoppingBasket,
  eating: UtensilsCrossed,
  transport: Bus,
  coffee: Coffee,
  fun: Gamepad2,
  health: HeartPulse,
  learning: GraduationCap,
  giving: HandHeart,
  income: Banknote,
};

export const MOOD_ICONS: Record<MoodKey, LucideIcon> = {
  radiant: Sun,
  calm: CloudSun,
  okay: Cloud,
  tender: CloudRain,
  weary: CloudMoon,
};

export const MILESTONE_ICONS: Record<MilestoneId, LucideIcon> = {
  fireflies: Sparkles,
  butterflies: Flower2,
  'blossom-tree': TreeDeciduous,
  lanterns: Lamp,
};
