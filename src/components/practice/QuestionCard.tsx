// 현재 문제의 지문, 답안 입력과 피드백을 렌더링하는 컴포넌트
import type { PracticeQuestion, ReviewRating, Word, WordProgress } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WordAudioButtons } from '@/components/words/WordAudioButtons';
import { AnswerFeedback } from './AnswerFeedback';

interface QuestionCardProps {
  current: PracticeQuestion;
  currentWord: Word;
  selected: string | null;
  input: string;
  feedback: boolean | null;
  showKoreanReading: boolean;
  wordProgress?: WordProgress;
  onSelectedChange: (value: string | null) => void;
  onInputChange: (value: string) => void;
  onCheck: () => void;
  onRate: (rating: ReviewRating) => void;
}

export function QuestionCard({
  current,
  currentWord,
  selected,
  input,
  feedback,
  showKoreanReading,
  wordProgress,
  onSelectedChange,
  onInputChange,
  onCheck,
  onRate,
}: QuestionCardProps) {
  const showReadingGuide = current.kind === 'multiple-choice' || feedback !== null;
  const canCheck = current.kind === 'typing' ? !!input.trim() : !!selected;

  return (
    <Card className="p-5 sm:p-7">
      <p className="text-sm font-semibold text-muted">{current.instruction}</p>
      {showReadingGuide && (
        <p className="mt-3 text-center text-sm font-semibold text-muted">
          <span className="font-jp">{currentWord.kanaReading}</span>
          {showKoreanReading && <> · {currentWord.reading}</>}
        </p>
      )}
      {current.kind === 'listening' ? (
        <div className="my-8 flex justify-center">
          <WordAudioButtons word={currentWord} />
        </div>
      ) : (
        <div className="my-7 text-center">
          <p className={`${current.kind === 'reverse' ? '' : 'font-jp'} whitespace-pre-wrap text-3xl font-bold leading-relaxed text-brand sm:text-4xl`}>{current.prompt}</p>
          {current.kind === 'typing' && <p className="mt-3 text-lg font-semibold text-muted">{currentWord.meaning}</p>}
          {current.kind === 'cloze' && current.example && <p className="mt-3 text-sm text-muted">{current.example.korean}</p>}
        </div>
      )}

      {current.kind === 'typing' ? (
        <form onSubmit={(event) => { event.preventDefault(); onCheck(); }}>
          <label htmlFor="practice-answer" className="mb-2 block text-sm font-semibold text-ink">읽기 입력</label>
          <input
            id="practice-answer"
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            disabled={feedback !== null}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="예: がっこう 또는 gakkou"
            className="min-h-12 w-full rounded-button border border-border bg-surface px-4 py-3 text-lg outline-none focus:border-accent"
          />
        </form>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {current.options.map((option) => {
            const isAnswer = option === current.answer;
            const isSelected = option === selected;
            let tone = 'border-border bg-surface hover:border-accent';
            if (feedback !== null && isAnswer) tone = 'border-success bg-success/10 text-success font-bold';
            else if (feedback !== null && isSelected && !isAnswer) tone = 'border-danger bg-danger/10 text-danger line-through';
            else if (isSelected) tone = 'border-accent bg-accent/10 text-accent';
            return (
              <button
                key={option}
                type="button"
                disabled={feedback !== null}
                aria-pressed={isSelected}
                onClick={() => onSelectedChange(option)}
                className={`min-h-12 rounded-card border px-4 py-3 text-center font-semibold transition disabled:cursor-default ${current.kind === 'reverse' || current.kind === 'cloze' ? 'font-jp text-lg' : ''} ${tone}`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}

      {feedback === null ? (
        <div className="mt-6">
          <Button type="button" className="min-h-12 w-full" disabled={!canCheck} onClick={onCheck}>정답 확인</Button>
          <p className="mt-2 text-center text-xs text-muted">{current.kind === 'listening' ? '스피커 버튼으로 발음을 들어보세요' : 'Space: 정답 보기'}</p>
        </div>
      ) : (
        <AnswerFeedback
          current={current}
          currentWord={currentWord}
          feedback={feedback}
          wordProgress={wordProgress}
          onRate={onRate}
        />
      )}
    </Card>
  );
}
