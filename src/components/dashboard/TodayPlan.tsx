// 홈의 오늘 목표(컴팩트)와 SRS 추천 학습 hero 카드를 렌더링하는 컴포넌트
import type { DailyPlan } from '@/types';
import { getDailyStartState } from '@/utils/daily-plan';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';

interface TodayPlanProps {
  plan: DailyPlan;
  completedCount: number;
  onStart: () => void;
}

export function TodayPlan({ plan, completedCount, onStart }: TodayPlanProps) {
  const completed = Math.min(completedCount, plan.capacity);
  const percentage = plan.capacity > 0 ? Math.round((completed / plan.capacity) * 100) : 0;
  const remaining = Math.max(0, plan.capacity - completed);
  const startState = getDailyStartState(plan, plan.reviewWords.length);

  return (
    <>
      <Card className="flex items-center gap-3 px-4 py-3">
        <ProgressRing value={percentage} size={56} strokeWidth={6} label={`오늘 목표 ${percentage}%`}>
          <span className="text-xs font-extrabold text-brand">{percentage}%</span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">오늘의 목표</p>
          <p className="mt-0.5 text-xs text-muted">
            {completed}/{plan.capacity}단어 · 목표까지 {remaining}단어
          </p>
        </div>
      </Card>

      <Card className="border-coral/30 p-5">
        <Badge tone="coral">SRS 복습</Badge>
        <h2 className="mt-2 text-xl font-extrabold text-brand">오늘의 추천 학습</h2>
        <p className="mt-1 text-sm text-muted">
          {plan.lesson?.title ?? '자유 복습'} · 새 단어 {plan.newWords.length}개 · 복습 {plan.reviewWords.length}개
        </p>
        <Button
          type="button"
          className="mt-4 min-h-11 w-full bg-coral-ink text-white hover:opacity-90"
          onClick={onStart}
          disabled={!startState.canStart}
        >
          {startState.canStart ? '학습 시작하기 →' : startState.label}
        </Button>
      </Card>
    </>
  );
}
