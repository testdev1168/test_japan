import type { DailyPlan, LearningGoal } from '@/types';
import { getGoalDetails } from '@/data/curriculum';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface TodayPlanProps {
  plan: DailyPlan;
  goal: LearningGoal;
  completedCount: number;
  streak: number;
  onStart: () => void;
  onOpenSettings: () => void;
}

export function TodayPlan({ plan, goal, completedCount, streak, onStart, onOpenSettings }: TodayPlanProps) {
  const goalDetails = getGoalDetails(goal);
  const completed = Math.min(completedCount, plan.capacity);
  const progress = plan.capacity > 0 ? Math.round((completed / plan.capacity) * 100) : 0;
  const isDone = completed >= plan.capacity;

  return (
    <Card className="overflow-hidden border-accent/20 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-brand">오늘의 학습 플랜</h2>
            <Badge tone="accent">{goalDetails.icon} {goalDetails.label}</Badge>
            {streak > 0 && <Badge tone="success">🔥 {streak}일 연속</Badge>}
          </div>
          <p className="mt-2 text-sm text-muted">
            {plan.lesson ? `${plan.lesson.title} · 새 단어와 복습을 함께 학습해요.` : '모든 레슨을 완료했어요. 복습과 자유 연습을 계속해보세요.'}
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onOpenSettings} aria-label="학습 설정 열기">⚙️ 설정</Button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-button bg-accent/10 p-3 text-center">
          <p className="text-2xl font-bold text-accent">{plan.newWords.length}</p>
          <p className="text-xs font-semibold text-muted">새 단어</p>
        </div>
        <div className="rounded-button bg-success/10 p-3 text-center">
          <p className="text-2xl font-bold text-success">{plan.reviewWords.length}</p>
          <p className="text-xs font-semibold text-muted">복습</p>
        </div>
        <div className="rounded-button bg-black/5 p-3 text-center">
          <p className="text-2xl font-bold text-ink">{plan.words.length}</p>
          <p className="text-xs font-semibold text-muted">오늘 문제</p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs font-semibold text-muted">
          <span>오늘 목표 {plan.capacity}문제</span>
          <span>{completed}/{plan.capacity} · {progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-badge bg-black/10">
          <div className="h-full rounded-badge bg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <Button
        type="button"
        className="mt-5 w-full py-3"
        onClick={onStart}
        disabled={plan.words.length === 0 || isDone}
      >
        {isDone ? '오늘 학습 완료!' : plan.words.length > 0 ? '오늘 학습 시작' : '현재 복습할 단어가 없어요'}
      </Button>
    </Card>
  );
}
