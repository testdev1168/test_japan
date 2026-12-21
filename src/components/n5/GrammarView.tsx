// N5 문법 목록과 학습 상태 필터를 렌더링하는 화면
import { useState } from 'react';
import type { N5Progress, N5ProgressActions } from '@/types/n5';
import { GRAMMAR_LESSONS } from '@/data/n5/grammar';
import { Button } from '@/components/ui/Button';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { GrammarLessonCard } from './GrammarLessonCard';

interface GrammarViewProps {
  progress: N5Progress;
  actions: N5ProgressActions;
  showKoreanReading: boolean;
  onShowKoreanReadingChange: (show: boolean) => void;
}

type Filter = 'all' | 'wrong' | 'completed';

export function GrammarView({ progress, actions, showKoreanReading, onShowKoreanReadingChange }: GrammarViewProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const visibleLessons = GRAMMAR_LESSONS.filter((lesson) => {
    if (filter === 'completed') return progress.grammarCompletedLessonIds.includes(lesson.id);
    if (filter === 'wrong') return lesson.questions.some((question) => progress.grammarWrongQuestionIds.includes(question.id));
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-brand">N5 문법·문형</h2>
          <p className="mt-1 text-sm text-muted">핵심 20항목 · {progress.grammarCompletedLessonIds.length}개 학습 완료 · 오답 {progress.grammarWrongQuestionIds.length}개</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <KoreanReadingToggle label="가나 읽기 표시" checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
          {([['all', '전체'], ['wrong', '오답'], ['completed', '학습함']] as const).map(([value, label]) => (
            <Button key={value} type="button" size="sm" variant={filter === value ? 'accent' : 'outline'} onClick={() => setFilter(value)}>{label}</Button>
          ))}
        </div>
      </div>
      {visibleLessons.length === 0 ? (
        <p className="rounded-card border border-border bg-surface p-6 text-center text-sm text-muted">표시할 문법 항목이 없습니다.</p>
      ) : visibleLessons.map((lesson) => (
        <GrammarLessonCard
          key={lesson.id}
          lesson={lesson}
          completed={progress.grammarCompletedLessonIds.includes(lesson.id)}
          wrongQuestionIds={progress.grammarWrongQuestionIds}
          onRecordAnswer={actions.recordGrammarAnswer}
          onComplete={actions.completeGrammarLesson}
          showKoreanReading={showKoreanReading}
        />
      ))}
    </div>
  );
}
