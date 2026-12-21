// 대시보드의 오늘 목표와 학습 시작 카드를 렌더링하는 컴포넌트
import type { DailyPlan } from '@/types';
import { getDailyStartState } from '@/utils/daily-plan';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';

interface TodayPlanProps {
  plan: DailyPlan;
  completedCount: number;
  dueCount: number;
  onStart: () => void;
  onOpenSettings: () => void;
}

export function TodayPlan({ plan, completedCount, dueCount, onStart, onOpenSettings }: TodayPlanProps) {
  const completed = Math.min(completedCount, plan.capacity);
  const percentage = plan.capacity > 0 ? Math.round((completed / plan.capacity) * 100) : 0;
  const remaining = Math.max(0, plan.capacity - completed);
  const startState = getDailyStartState(plan, dueCount);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><span className="text-coral">◎</span> 오늘의 목표</h2>
          <Button type="button" variant="ghost" size="sm" onClick={onOpenSettings} aria-label="학습 설정 열기">⚙️</Button>
        </div>
        <div className="mt-4 flex items-center justify-center gap-5">
          <ProgressRing value={percentage} size={124} strokeWidth={10} label={`오늘 목표 ${percentage}%`}>
            <div>
              <p className="text-3xl font-extrabold text-brand">{percentage}%</p>
              <p className="mt-1 text-[11px] font-semibold text-muted">{completed}/{plan.capacity}단어</p>
            </div>
          </ProgressRing>
          <div className="text-sm leading-6">
            <p className="font-bold text-ink">오늘 {completed}단어 학습</p>
            <p className="text-muted">목표까지 {remaining}단어 남음</p>
          </div>
        </div>
      </Card>

      <Card className="flex flex-col border-coral/20 bg-coral/5 p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-coral-ink"><span>♥</span> 복습 대기</h2>
        <p className="mt-4 text-3xl font-extrabold text-ink">복습 {dueCount}개 <span className="text-coral">⚡</span></p>
        <p className="mt-1 text-sm text-muted">망각곡선 기반 맞춤 복습</p>
        <Button
          type="button"
          className="mt-auto w-full bg-coral-ink text-white hover:opacity-90"
          onClick={onStart}
          disabled={!startState.canStart}
        >
          {startState.label}
        </Button>
      </Card>
    </div>
  );
}
