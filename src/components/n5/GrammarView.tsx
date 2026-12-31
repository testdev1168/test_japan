// N5 문법 목록과 학습 상태 필터를 렌더링하는 화면
import { useState } from 'react';
import { Info } from 'lucide-react';
import type { N5Progress, N5ProgressActions } from '@/types/n5';
import { GRAMMAR_LESSONS } from '@/data/n5/grammar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ChipRow } from '@/components/ui/ChipRow';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { GrammarLessonCard } from './GrammarLessonCard';

interface GrammarViewProps {
  progress: N5Progress;
  actions: N5ProgressActions;
  showKoreanReading: boolean;
  onShowKoreanReadingChange: (show: boolean) => void;
}

type Filter = 'all' | 'wrong' | 'completed';

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: '전체' },
  { id: 'wrong', label: '오답' },
  { id: 'completed', label: '학습함' },
];

export function GrammarView({ progress, actions, showKoreanReading, onShowKoreanReadingChange }: GrammarViewProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [infoOpen, setInfoOpen] = useState(false);
  const visibleLessons = GRAMMAR_LESSONS.filter((lesson) => {
    if (filter === 'completed') return progress.grammarCompletedLessonIds.includes(lesson.id);
    if (filter === 'wrong') return lesson.questions.some((question) => progress.grammarWrongQuestionIds.includes(question.id));
    return true;
  });

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-extrabold text-brand">N5 문법·문형</h2>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            aria-label="문법 콘텐츠 검수 상태 안내"
            className="flex h-11 w-11 items-center justify-center rounded-button text-muted transition hover:bg-brand/5 hover:text-ink"
          >
            <Info size={18} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
        <p className="text-sm text-muted">
          핵심 20항목 · {progress.grammarCompletedLessonIds.length}개 학습 완료 · 오답 {progress.grammarWrongQuestionIds.length}개
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <KoreanReadingToggle label="가나 읽기" checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
        <ChipRow items={FILTERS} active={filter} onChange={setFilter} ariaLabel="문법 학습 상태 필터" />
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

      <BottomSheet
        open={infoOpen}
        title="콘텐츠 상태 안내"
        description="문법·지문·모의시험 문제의 검수 기준"
        onClose={() => setInfoOpen(false)}
      >
        <p className="text-sm leading-6 text-muted">
          이 화면의 문법·문형 콘텐츠는 <strong className="text-ink">AI 생성 초안</strong>이며 자동 규칙 검사만 거쳤습니다.
          원어민 검수나 독립 엔진 검증을 의미하지 않으므로, 학습 보조 자료로 활용해 주세요.
        </p>
      </BottomSheet>
    </div>
  );
}
