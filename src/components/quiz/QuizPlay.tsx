import type { QuizState, Word } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface QuizPlayProps {
  state: QuizState;
  currentWord: Word | undefined;
  hearts: boolean[];
  onSelectOption: (optionId: string) => void;
  onNext: () => void; // '다음 문제' 버튼 — 사용자가 누를 때만 이동
  onRestart: () => void;
  onBackToStudy: () => void;
  onQuizAnswer: (correct: boolean) => void; // 오늘 퀴즈 활동 기록
}

const focusClasses =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]';

/** 퀴즈 2단계 — 카드로 단어를 보고 4지선다(로마자) 중 하나를 선택 */
export function QuizPlay({
  state,
  currentWord,
  hearts,
  onSelectOption,
  onNext,
  onRestart,
  onBackToStudy,
  onQuizAnswer,
}: QuizPlayProps) {
  const answered = state.feedback !== null;

  /** 선택 처리 + 오늘 퀴즈 활동 기록 */
  const handleSelect = (optionId: string) => {
    if (answered || !currentWord) return;
    onSelectOption(optionId);
    onQuizAnswer(optionId === currentWord.id);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{hearts.map((h) => (h ? '❤️' : '🖤')).join('')}</span>
          <Badge tone="accent">
            {Math.min(state.currentIndex + 1, state.wordIds.length)}/{state.wordIds.length}번 문제
          </Badge>
          <Badge tone="accent">{state.correctCount}개 정답</Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={onBackToStudy}>
          ← 단어 다시 보기
        </Button>
      </div>

      {state.feedback && (
        <div
          className={`rounded-card border px-4 py-3 text-sm font-semibold ${
            state.feedback === 'correct'
              ? 'border-success/40 bg-success/10 text-success'
              : 'border-danger/40 bg-danger/10 text-danger'
          }`}
        >
          {state.feedback === 'correct' ? '정답입니다!' : '틀렸어요. 하트를 잃었습니다.'}
        </div>
      )}

      {state.gameOver ? (
        <Card className="p-8 text-center">
          <p className="text-4xl">{state.hearts > 0 ? '🎉' : '💔'}</p>
          <p className="mt-3 text-xl font-bold">{state.hearts > 0 ? '퀴즈 클리어!' : '게임 오버'}</p>
          <p className="mt-1 text-sm text-muted">
            {state.correctCount}개 정답
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button variant="outline" onClick={onBackToStudy}>
              다시 외우기
            </Button>
            <Button onClick={onRestart}>다시 시작</Button>
          </div>
        </Card>
      ) : currentWord ? (
        <div className="mx-auto w-full max-w-xl space-y-5">
          <Card className="p-6 text-center sm:p-8">
            <p className="font-jp text-4xl font-bold text-ink sm:text-5xl">{currentWord.japanese}</p>
          </Card>
          <p className="text-center text-sm font-semibold text-muted">발음과 뜻을 고르세요</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {state.options.map((opt) => {
              const isAnswer = opt.id === currentWord.id;
              const isSelected = state.selectedOption === opt.id;
              let tone = 'border-border bg-surface hover:border-accent';
              if (answered && isAnswer) tone = 'border-success bg-success/10 text-success font-bold';
              else if (answered && isSelected) tone = 'border-danger bg-danger/10 text-danger line-through';
              return (
                <button
                  key={opt.id}
                  disabled={answered}
                  aria-pressed={isSelected}
                  onClick={() => handleSelect(opt.id)}
                  className={`min-h-11 w-full rounded-card border px-4 py-3 text-center transition disabled:cursor-default ${focusClasses} ${tone}`}
                >
                  <span className="text-lg font-bold italic text-accent">{opt.romaji}</span>
                  <span className="mt-0.5 block text-sm font-semibold text-ink">{opt.meaning}</span>
                </button>
              );
            })}
          </div>
          {answered && !state.gameOver && (
            <Button className="w-full" onClick={onNext}>
              다음 문제 →
            </Button>
          )}
        </div>
      ) : null}
    </>
  );
}
