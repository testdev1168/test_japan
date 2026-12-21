import { useState } from 'react';
import type { CurriculumLesson, CurriculumUnit, UserProgress } from '@/types';
import { getAllLessons, getLessonWords, getNextLesson, isLessonComplete } from '@/data/curriculum';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';

interface RoadmapListProps {
  curriculum: CurriculumUnit[];
  progress: UserProgress;
  onSelectLesson: (lesson: CurriculumLesson) => void;
}

export function RoadmapList({ curriculum, progress, onSelectLesson }: RoadmapListProps) {
  const [showAll, setShowAll] = useState(false);
  const lessons = getAllLessons(curriculum);
  const nextLesson = getNextLesson(curriculum, progress);
  const nextIndex = lessons.findIndex((lesson) => lesson.id === nextLesson?.id);
  const startIndex = nextIndex < 0 ? Math.max(0, lessons.length - 3) : nextIndex;
  const visibleLessons = showAll ? lessons : lessons.slice(startIndex, startIndex + 3);

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink">오늘의 레슨</h2>
          <p className="mt-1 text-xs text-muted">레슨의 모든 단어를 한 번 이상 맞히면 다음 단계가 열려요.</p>
        </div>
        {lessons.length > 3 && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowAll((current) => !current)}>
            {showAll ? '접기' : '전체 보기'}
          </Button>
        )}
      </div>
      <div className="space-y-3">
        {visibleLessons.map((lesson) => {
          const complete = isLessonComplete(lesson, progress);
          const current = nextLesson?.id === lesson.id;
          const locked = !complete && !current;
          const correctWords = lesson.wordIds.filter((wordId) => {
            const wordProgress = progress.wordProgress[wordId];
            return !!wordProgress && wordProgress.correctCount > 0;
          }).length;
          const percentage = lesson.wordIds.length > 0 ? Math.round((correctWords / lesson.wordIds.length) * 100) : 0;
          const words = getLessonWords(lesson).slice(0, 3);
          return (
            <Card key={lesson.id} className={`p-4 ${locked ? 'opacity-55' : ''} ${current ? 'border-accent/40' : ''}`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">{lesson.title}</h3>
                    <Badge tone={complete ? 'success' : current ? 'accent' : 'muted'}>
                      {complete ? '완료' : current ? '진행 중' : '대기'}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {words.map((word) => (
                      <span key={word.id} className="rounded-badge bg-background px-2 py-1 text-[11px] font-semibold text-muted">
                        <span className="font-jp text-ink">{word.japanese}</span> ({word.kanaReading}) · {word.meaning}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-2">
                    <ProgressRing value={percentage} size={48} strokeWidth={4} label={`${lesson.title} ${percentage}%`} />
                    <span className="text-xs font-bold text-muted">{percentage}%</span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={complete ? 'outline' : 'accent'}
                    disabled={locked}
                    onClick={() => onSelectLesson(lesson)}
                    className={current && correctWords > 0 ? 'bg-coral-ink text-white' : ''}
                  >
                    {locked ? '대기 중' : complete ? '복습하기' : correctWords > 0 ? '이어하기' : '학습 시작'}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
        {visibleLessons.length === 0 && <Card className="p-5 text-sm text-muted">아직 구성된 레슨이 없어요.</Card>}
      </div>
    </section>
  );
}
