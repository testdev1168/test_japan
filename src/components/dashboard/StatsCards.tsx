import type { UserProgress } from '@/types';
import { ALL_WORDS } from '@/data';
import { getMasteredWordCount } from '@/utils/srs';
import { Card } from '@/components/ui/Card';

interface StatsCardsProps {
  progress: UserProgress;
}

export function StatsCards({ progress }: StatsCardsProps) {
  const total = ALL_WORDS.length;
  const mastered = getMasteredWordCount(progress.wordProgress);
  const rate = total > 0 ? Math.round((mastered / total) * 100) : 0;
  const learning = Object.values(progress.wordProgress).filter(
    (word) => word.stage === 'learning' || word.stage === 'review',
  ).length;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><span className="text-brand">▥</span> 전체 N5 단어 마스터리</h2>
        <span className="text-sm font-extrabold text-brand">{rate}%</span>
      </div>
      <p className="mt-3 text-sm text-muted">학습 완료 <strong className="text-ink">{mastered}</strong> / 전체 {total}단어</p>
      <div className="mt-3 h-3 overflow-hidden rounded-badge bg-brand/10">
        <div className="h-full rounded-badge bg-brand transition-all duration-500" style={{ width: `${rate}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs font-semibold text-muted">
        <span>진행률 {rate}%</span>
        <span>학습 중 {learning}개</span>
      </div>
    </Card>
  );
}
