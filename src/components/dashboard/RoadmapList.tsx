import type { CurriculumLesson, CurriculumUnit, UserProgress } from '@/types';
import { getNextLesson, isLessonComplete } from '@/data/curriculum';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

interface RoadmapListProps {
  curriculum: CurriculumUnit[];
  progress: UserProgress;
  onSelectLesson: (lesson: CurriculumLesson) => void;
}

export function RoadmapList({ curriculum, progress, onSelectLesson }: RoadmapListProps) {
  const nextLesson = getNextLesson(curriculum, progress);

  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-bold">목표별 학습 로드맵</h2>
        <p className="mt-1 text-sm text-muted">레슨의 모든 단어를 한 번 이상 맞히면 다음 단계가 열려요.</p>
      </div>
      <div className="space-y-5">
        {curriculum.map((unit) => {
          const completedLessons = unit.lessons.filter((lesson) => isLessonComplete(lesson, progress)).length;
          return (
            <div key={unit.category}>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="font-bold text-brand">{unit.title}</h3>
                  <p className="text-xs text-muted">{unit.description}</p>
                </div>
                <span className="text-xs font-semibold text-muted">{completedLessons}/{unit.lessons.length} 레슨</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {unit.lessons.map((lesson) => {
                  const complete = isLessonComplete(lesson, progress);
                  const current = nextLesson?.id === lesson.id;
                  const locked = !complete && !current;
                  const correctWords = lesson.wordIds.filter((wordId) => {
                    const wordProgress = progress.wordProgress[wordId];
                    return !!wordProgress && wordProgress.correctCount > 0;
                  }).length;
                  const percentage = Math.round((correctWords / lesson.wordIds.length) * 100);
                  return (
                    <Card key={lesson.id} className={`p-4 ${locked ? 'opacity-50' : ''} ${current ? 'ring-2 ring-accent' : ''}`}>
                      <button
                        type="button"
                        className="w-full text-left disabled:cursor-not-allowed"
                        disabled={locked}
                        onClick={() => onSelectLesson(lesson)}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <Badge tone={complete ? 'success' : current ? 'accent' : 'muted'}>
                            {complete ? '완료' : current ? '진행 중' : '잠김'}
                          </Badge>
                          <span className="text-xs text-muted">{correctWords}/{lesson.wordIds.length} 단어</span>
                        </span>
                        <span className="mt-2 block font-semibold text-ink">{lesson.title}</span>
                        <span className="mt-3 block h-2 overflow-hidden rounded-badge bg-black/10">
                          <span className={`block h-full rounded-badge ${complete ? 'bg-success' : 'bg-accent'}`} style={{ width: `${percentage}%` }} />
                        </span>
                        <span className="mt-2 block text-xs font-semibold text-accent">
                          {locked ? '이전 레슨을 완료해 주세요' : complete ? '다시 학습하기 →' : '레슨 시작하기 →'}
                        </span>
                      </button>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
