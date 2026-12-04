import type { Category, DailyActivity, UserProgress } from '@/types';
import { TodayStudy } from './QuestList';
import { RoadmapList } from './RoadmapList';
import { StatsCards } from './StatsCards';

interface DashboardViewProps {
  progress: UserProgress;
  todayActivity: DailyActivity;
  onSelectCategory: (category: Category) => void;
}

export function DashboardView({ progress, todayActivity, onSelectCategory }: DashboardViewProps) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand">대시보드</h1>
        <p className="text-sm text-muted">오늘도 일본어 단어를 공부해 볼까요?</p>
      </div>
      <StatsCards progress={progress} />
      <TodayStudy activity={todayActivity} />
      <RoadmapList progress={progress} onSelectCategory={onSelectCategory} />
    </div>
  );
}
