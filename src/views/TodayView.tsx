import { Hero } from '../components/Hero';
import { HabitsPanel } from '../components/HabitsPanel';
import { HabitDetail } from '../components/HabitDetail';
import { BudgetMini, NoteCard, ReadingMini, UpNextCard } from '../components/MiniCards';

export function TodayView() {
  return (
    <div className="view-stack">
      <Hero />
      <div className="today-grid">
        <HabitsPanel />
        <HabitDetail />
      </div>
      <div className="life-grid">
        <UpNextCard />
        <ReadingMini />
        <BudgetMini />
        <NoteCard />
      </div>
    </div>
  );
}
