// 드릴 문제의 보기·입력·해설을 렌더링하는 카드
import { useState } from 'react';
import type { DrillQuestion, DrillSet } from '@/types/drill';
import { JapaneseAudioButtons } from '@/components/ui/JapaneseAudioButtons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface DrillQuestionCardProps {
  set: DrillSet;
  question: DrillQuestion;
  position: number;
  total: number;
  revealed: boolean;
  selected: string | null;
  onSubmit: (value: string) => void;
  onNext: () => void;
}

export function DrillQuestionCard({
  set,
  question,
  position,
  total,
  revealed,
  selected,
  onSubmit,
  onNext,
}: DrillQuestionCardProps) {
  const [draft, setDraft] = useState('');
  const correct = revealed && selected === question.answer;

  const submitTyping = () => {
    if (revealed || draft.trim().length === 0) return;
    onSubmit(draft);
    setDraft('');
  };

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold text-muted">{position} / {total} 문제</p>
        <p className="text-xs text-muted">{set.mode === 'choice' ? '보기에서 고르기' : '듣고 입력하기'}</p>
      </div>

      <p className="mt-4 break-keep font-jp text-2xl font-extrabold text-ink">{question.prompt}</p>
      {question.hint && <p className="mt-2 text-sm text-muted">{question.hint}</p>}
      {question.audio && (
        <div className="mt-3">
          <JapaneseAudioButtons text={question.audio} />
        </div>
      )}

      {set.mode === 'choice' && question.options ? (
        <div className="mt-4 grid gap-2">
          {question.options.map((option) => {
            const isAnswer = revealed && option === question.answer;
            const isWrongPick = revealed && option === selected && option !== question.answer;
            return (
              <Button
                key={option}
                type="button"
                variant={isAnswer ? 'accent' : 'outline'}
                className={`justify-start font-jp text-base ${isWrongPick ? 'border-danger text-danger' : ''}`}
                disabled={revealed}
                onClick={() => onSubmit(option)}
              >
                {option}
              </Button>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submitTyping();
            }}
            disabled={revealed}
            placeholder="히라가나 또는 로마자"
            aria-label="받아쓰기 답안 입력"
            className="min-h-11 flex-1 rounded-button border border-border bg-background px-3 text-sm text-ink outline-none focus-visible:border-accent"
          />
          <Button type="button" onClick={submitTyping} disabled={revealed}>제출</Button>
        </div>
      )}

      {revealed && (
        <div className={`mt-5 rounded-card border p-4 ${correct ? 'border-success/40 bg-success/10' : 'border-danger/40 bg-danger/10'}`}>
          <p className={`font-bold ${correct ? 'text-success' : 'text-danger'}`}>
            {correct ? '정답입니다!' : '아쉬워요.'}
          </p>
          <p className="mt-2 text-sm font-semibold text-ink">정답: <span className="font-jp">{question.answer}</span></p>
          <p className="mt-1 text-sm text-muted">{question.explanation}</p>
          <div className="mt-3 flex justify-end">
            <Button type="button" variant="accent" size="sm" onClick={onNext}>다음</Button>
          </div>
        </div>
      )}
    </Card>
  );
}
