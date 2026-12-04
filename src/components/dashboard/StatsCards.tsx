import type { UserProgress } from '@/types';
import { ALL_WORDS } from '@/data';
import { Card } from '@/components/ui/Card';

interface StatsCardsProps {
  progress: UserProgress;
}

/** 대시보드 상단 통계: 전체 암기 진도율 */
export function StatsCards({ progress }: StatsCardsProps) {
  const total = ALL_WORDS.length;
  const memorized = progress.memorizedWordIds.length;
  const rate = Math.round((memorized / total) * 100);

  return (
    <div className="grid gap-4">
      <Card className="p-5">
        <p className="text-sm text-muted">전체 암기 진도</p>
        <p className="mt-1 text-3xl font-bold text-success">
          {rate}
          <span className="text-base">%</span>
        </p>
        <p className="mt-1 text-xs text-muted">
          {memorized}/{total} 단어
        </p>
      </Card>
    </div>
  );
}
