// 모의시험 응시 중 문항·타이머·답안 선택을 렌더링하는 컴포넌트
import type { MockQuestion, N5Section } from '@/types/n5';
import { formatRemainingSeconds } from '@/utils/mock-exam';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { N5QuestionCard } from './N5QuestionCard';
import { PassageAudio } from './PassageAudio';

const SECTION_LABELS: Record<N5Section, string> = {
  vocabulary: '어휘', grammar: '문법', reading: '읽기', listening: '듣기',
};

interface MockExamRunnerProps {
  question: MockQuestion;
  index: number;
  total: number;
  remaining: number;
  selected?: string;
  onSelect: (answer: string) => void;
  onNext: () => void;
}

export function MockExamRunner({ question, index, total, remaining, selected, onSelect, onNext }: MockExamRunnerProps) {
  const progress = Math.round((index / total) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="accent">{SECTION_LABELS[question.section]}</Badge>
        <span className="text-sm font-bold text-muted">{index + 1}/{total}</span>
        <span className="rounded-badge bg-danger/10 px-3 py-1 text-sm font-bold text-danger" role="timer">{formatRemainingSeconds(remaining)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-badge bg-black/10">
        <div className="h-full rounded-badge bg-accent transition-all" style={{ width: `${progress}%` }} />
      </div>
      {question.audioText && <PassageAudio key={question.id} text={question.audioText} />}
      {question.passageJapanese && question.section !== 'listening' && (
        <p className="font-jp whitespace-pre-wrap break-words rounded-card bg-background p-4 text-sm leading-7 text-ink">{question.passageJapanese}</p>
      )}
      {question.section === 'listening' && <p className="text-xs text-muted">오답의 지문과 해설은 제출 후에 확인할 수 있습니다.</p>}
      <N5QuestionCard question={question} selected={selected} onSelect={onSelect} />
      <Button type="button" className="w-full" disabled={!selected} onClick={onNext}>{index + 1 === total ? '제출하기' : '다음 문제'}</Button>
    </div>
  );
}
