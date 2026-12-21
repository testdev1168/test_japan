// 통합 오답 복습의 현재 문제·지문·음성·채점 피드백을 렌더링하는 컴포넌트
import type { N5ReviewQuestion } from '@/types/n5';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { N5QuestionCard } from './N5QuestionCard';
import { PassageAudio } from './PassageAudio';
import { N5_SECTION_LABELS } from './n5-section-labels';

interface N5ReviewRunnerProps {
  item: N5ReviewQuestion;
  index: number;
  total: number;
  selected: string | null;
  onSelect: (answer: string) => void;
  onNext: () => void;
}

export function N5ReviewRunner({ item, index, total, selected, onSelect, onNext }: N5ReviewRunnerProps) {
  const { question } = item;
  const showResult = selected !== null;
  const correct = selected === question.answer;
  const sectionLabel = item.source === 'grammar' ? '문법' : N5_SECTION_LABELS[item.question.section];
  const sourceLabel = item.source === 'grammar' ? '문법 오답' : `모의시험 · ${sectionLabel}`;
  const progress = Math.round(((index + 1) / total) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="accent">{sourceLabel}</Badge>
        <span className="text-sm font-bold text-muted">{index + 1} / {total}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-badge bg-black/10"
        role="progressbar"
        aria-label="오답 복습 진행률"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <div className="h-full rounded-badge bg-accent transition-all" style={{ width: `${progress}%` }} />
      </div>

      {item.source === 'mock' && item.question.audioText && (
        <PassageAudio key={item.question.id} text={item.question.audioText} />
      )}
      {item.source === 'mock' && item.question.passageJapanese
        && (item.question.section !== 'listening' || showResult) && (
        <p className="font-jp whitespace-pre-wrap break-words rounded-card bg-background p-4 text-sm leading-7 text-ink">
          {item.question.passageJapanese}
        </p>
      )}

      <N5QuestionCard
        question={question}
        selected={selected ?? undefined}
        onSelect={onSelect}
        disabled={showResult}
        showResult={showResult}
      />
      {showResult && (
        <p role="status" className={`text-sm font-bold ${correct ? 'text-success' : 'text-danger'}`}>
          {correct ? '정답이에요!' : '아쉬워요. 정답과 해설을 확인해 보세요.'}
        </p>
      )}
      <Button type="button" className="min-h-11 w-full" disabled={!showResult} onClick={onNext}>
        {index + 1 === total ? '결과 보기' : '다음 문제'}
      </Button>
    </div>
  );
}
