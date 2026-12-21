import type { UserProgress } from '@/types';
import { ALL_WORDS } from '@/data';
import { getMasteredWordCount } from '@/utils/srs';
import { Card } from '@/components/ui/Card';

interface StatsCardsProps {
  progress: UserProgress;
  dueCount: number;
}

export function StatsCards({ progress, dueCount }: StatsCardsProps) {
  const total = ALL_WORDS.length;
  const mastered = getMasteredWordCount(progress.wordProgress);
  const rate = total > 0 ? Math.round((mastered / total) * 100) : 0;
  const learning = Object.values(progress.wordProgress).filter(
    (word) => word.stage === 'learning' || word.stage === 'review',
  ).length;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card className="p-5">
        <p className="text-sm text-muted">숙지한 단어</p>
        <p className="mt-1 text-3xl font-bold text-success">{rate}<span className="text-base">%</span></p>
        <p className="mt-1 text-xs text-muted">{mastered}/{total} 단어</p>
      </Card>
      <Card className="p-5">
        <p className="text-sm text-muted">지금 복습할 단어</p>
        <p className="mt-1 text-3xl font-bold text-accent">{dueCount}<span className="text-base">개</span></p>
        <p className="mt-1 text-xs text-muted">복습 기한이 된 단어</p>
      </Card>
      <Card className="p-5">
        <p className="text-sm text-muted">학습 중인 단어</p>
        <p className="mt-1 text-3xl font-bold text-brand">{learning}<span className="text-base">개</span></p>
        <p className="mt-1 text-xs text-muted">정답 이력으로 복습 간격이 조절돼요</p>
      </Card>
    </div>
  );
}
