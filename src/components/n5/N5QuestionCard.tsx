// N5 선택형 문제와 채점 결과를 렌더링하는 공통 컴포넌트
import type { N5Question } from '@/types/n5';

interface N5QuestionCardProps {
  question: N5Question;
  selected?: string;
  onSelect: (answer: string) => void;
  disabled?: boolean;
  showResult?: boolean;
}

export function N5QuestionCard({ question, selected, onSelect, disabled = false, showResult = false }: N5QuestionCardProps) {
  return (
    <div className="rounded-card border border-border bg-background p-4">
      <p className="font-jp text-base font-semibold leading-7 text-ink">{question.prompt}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {question.options.map((option) => {
          const isSelected = selected === option;
          const isAnswer = question.answer === option;
          let tone = 'border-border bg-surface text-ink hover:border-accent';
          if (showResult && isAnswer) tone = 'border-success bg-success/10 text-success font-bold';
          else if (showResult && isSelected && !isAnswer) tone = 'border-danger bg-danger/10 text-danger line-through';
          else if (isSelected) tone = 'border-accent bg-accent/10 text-accent font-bold';
          return (
            <button
              key={option}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onSelect(option)}
              className={`min-h-11 rounded-button border px-3 py-2 text-left text-sm transition disabled:cursor-default ${tone}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      {showResult && (
        <div className="mt-3 rounded-button bg-surface p-3 text-sm leading-6">
          <p className="font-bold text-brand">정답: {question.answer}</p>
          <p className="mt-1 text-muted">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
