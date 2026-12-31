// N5 읽기·듣기 지문 목록과 모드 필터를 렌더링하는 화면
import { useState } from 'react';
import type { N5Progress, N5ProgressActions } from '@/types/n5';
import { READING_PASSAGES } from '@/data/n5/reading';
import { ChipRow } from '@/components/ui/ChipRow';
import { ReadingPassageCard } from './ReadingPassageCard';

interface ReadingViewProps {
  progress: N5Progress;
  actions: N5ProgressActions;
}

type Filter = 'all' | 'reading' | 'listening';

export function ReadingView({ progress, actions }: ReadingViewProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const visiblePassages = READING_PASSAGES.filter((passage) => filter === 'all' || passage.mode === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-brand">읽기·듣기 지문</h2>
          <p className="mt-1 text-sm text-muted">짧은 지문 6개 · {progress.readingCompletedPassageIds.length}개 학습 완료</p>
        </div>
        <ChipRow
          ariaLabel="지문 유형 필터"
          active={filter}
          onChange={setFilter}
          items={[{ id: 'all', label: '전체' }, { id: 'reading', label: '읽기' }, { id: 'listening', label: '듣기' }]}
        />
      </div>
      {visiblePassages.map((passage) => (
        <ReadingPassageCard
          key={passage.id}
          passage={passage}
          completed={progress.readingCompletedPassageIds.includes(passage.id)}
          onComplete={actions.completeReadingPassage}
        />
      ))}
    </div>
  );
}
