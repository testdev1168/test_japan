import type { CurriculumLesson, CurriculumUnit, DailyActivity, DailyPlan, UserProgress } from '@/types';
import { getDueWords } from '@/utils/srs';
import { ALL_WORDS } from '@/data';
import { TodayStudy } from './QuestList';
import { RoadmapList } from './RoadmapList';
import { StatsCards } from './StatsCards';
import { TodayPlan } from './TodayPlan';

interface DashboardViewProps {
  progress: UserProgress;
  todayActivity: DailyActivity;
  curriculum: CurriculumUnit[];
  dailyPlan: DailyPlan;
  onSelectLesson: (lesson: CurriculumLesson) => void;
  onStartDaily: () => void;
  onOpenSettings: () => void;
}

export function DashboardView({
  progress,
  todayActivity,
  curriculum,
  dailyPlan,
  onSelectLesson,
  onStartDaily,
  onOpenSettings,
}: DashboardViewProps) {
  const dueCount = getDueWords(ALL_WORDS, progress.wordProgress).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-brand">대시보드</h1>
        <p className="text-sm text-muted">오늘도 일본어 단어를 공부해 볼까요?</p>
      </div>
      <TodayPlan
        plan={dailyPlan}
        goal={progress.settings.goal}
        completedCount={todayActivity.reviews}
        streak={progress.streak}
        onStart={onStartDaily}
        onOpenSettings={onOpenSettings}
      />
      <StatsCards progress={progress} dueCount={dueCount} />
      <TodayStudy activity={todayActivity} />
      <RoadmapList curriculum={curriculum} progress={progress} onSelectLesson={onSelectLesson} />
    </div>
  );
}
