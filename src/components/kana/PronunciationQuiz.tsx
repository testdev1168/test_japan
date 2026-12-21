// 발음 규칙 예시의 읽기를 확인하는 객관식 퀴즈
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JapaneseAudioButtons } from '@/components/ui/JapaneseAudioButtons';
import { usePronunciationQuiz } from '@/hooks/usePronunciationQuiz';

export function PronunciationQuiz() {
  const { questions, index, current, selectedAnswer, correctCount, finished, selectAnswer, next, restart } = usePronunciationQuiz();

  if (finished) {
    return (
      <Card className="p-5 text-center">
        <Badge tone="success">읽기 확인 완료</Badge>
        <h3 className="mt-3 text-xl font-extrabold text-brand">{correctCount}/{questions.length}개 정답</h3>
        <p className="mt-2 text-sm text-muted">틀린 예시는 위의 규칙 카드에서 소리와 뜻을 다시 확인해 보세요.</p>
        <Button type="button" className="mt-4" onClick={restart}>다시 풀기</Button>
      </Card>
    );
  }

  if (!current) return null;
  const isCorrect = selectedAnswer === current.answer;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge tone="accent">읽기 확인</Badge>
          <h3 className="mt-2 text-lg font-extrabold text-brand">발음 읽기 퀴즈</h3>
        </div>
        <p className="text-sm font-bold text-muted">{index + 1}/{questions.length} · 정답 {correctCount}개</p>
      </div>
      <p className="mt-4 text-sm text-muted">다음 단어의 발음(로마자)으로 알맞은 것을 고르세요.</p>
      <p className="font-jp mt-2 text-3xl font-extrabold text-brand">{current.japanese}</p>
      <div className="mt-3"><JapaneseAudioButtons text={current.japanese} /></div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {current.options.map((option) => {
          const selected = selectedAnswer === option;
          const answer = current.answer === option;
          let tone = 'border-border bg-surface text-ink hover:border-accent';
          if (selectedAnswer !== null && answer) tone = 'border-success bg-success/10 text-success font-bold';
          else if (selectedAnswer !== null && selected) tone = 'border-danger bg-danger/10 text-danger line-through';
          return (
            <button
              key={option}
              type="button"
              disabled={selectedAnswer !== null}
              aria-pressed={selected}
              onClick={() => selectAnswer(option)}
              className={`min-h-11 rounded-button border px-3 py-2 text-left text-sm font-semibold italic transition disabled:cursor-default ${tone}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      {selectedAnswer !== null && (
        <div className="mt-4 rounded-button bg-background p-3 text-sm leading-6" role="status">
          <p className="font-bold text-brand">{isCorrect ? '정답이에요!' : `정답은 ${current.answer}예요.`} {current.meaning}</p>
          <p className="mt-1 text-muted">위의 {current.ruleTitle} 카드 복습: {current.summary}</p>
        </div>
      )}
      <Button type="button" className="mt-4 w-full" disabled={selectedAnswer === null} onClick={next}>
        {index + 1 === questions.length ? '결과 보기' : '다음 문제'}
      </Button>
    </Card>
  );
}
