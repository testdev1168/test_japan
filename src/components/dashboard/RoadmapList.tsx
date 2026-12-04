import type { UserProgress } from '@/types';
import { CATEGORIES, categoryStats, wordsByCategory } from '@/data';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface RoadmapListProps {
  progress: UserProgress;
  onSelectCategory: (category: (typeof CATEGORIES)[number]) => void;
}

/** 11개 카테고리 순서의 학습 로드맵 — 앞 카테고리 완료 시 다음 해금 */
export function RoadmapList({ progress, onSelectCategory }: RoadmapListProps) {
  const stats = categoryStats();
  const mem = new Set(progress.memorizedWordIds);
  const isDone = (category: (typeof CATEGORIES)[number]) =>
    wordsByCategory(category).every((w) => mem.has(w.id));
  const firstIncomplete = CATEGORIES.find((c) => !isDone(c));

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">학습 로드맵</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {CATEGORIES.map((category, i) => {
          const s = stats[i];
          const done = isDone(category);
          const unlocked = done || category === firstIncomplete;
          const current = category === firstIncomplete;
          const userMem = wordsByCategory(category).filter((w) => mem.has(w.id)).length;
          return (
            <Card
              key={category}
              className={`p-4 ${unlocked ? 'cursor-pointer hover:shadow-lift' : 'opacity-50'} ${
                current ? 'ring-2 ring-accent' : ''
              }`}
              onClick={() => unlocked && onSelectCategory(category)}
            >
              <div className="flex items-center justify-between">
                <Badge tone={done ? 'success' : current ? 'accent' : 'muted'}>
                  {i + 1}단계 {done ? '· 클리어' : current ? '· 진행 중' : '· 잠김'}
                </Badge>
                <span className="text-xs text-muted">
                  {userMem}/{s.total}
                </span>
              </div>
              <p className="mt-2 font-semibold">{category}</p>
              <div className="mt-2 h-2 overflow-hidden rounded-badge bg-black/10">
                <div
                  className={`h-full rounded-badge ${done ? 'bg-success' : 'bg-accent'}`}
                  style={{ width: `${s.total ? Math.round((userMem / s.total) * 100) : 0}%` }}
                />
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
