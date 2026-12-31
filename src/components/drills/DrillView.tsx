// 연습 드릴 목록과 세션 진행·결과를 보여주는 화면
import type { DrillSet } from '@/types/drill';
import { DRILL_SETS } from '@/data/drills';
import { useDrill } from '@/hooks/useDrill';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DrillQuestionCard } from './DrillQuestionCard';
import { DrillReferenceTable } from './DrillReferenceTable';

export function DrillView() {
  const drill = useDrill();

  if (!drill.set) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <header>
          <h1 className="text-2xl font-extrabold text-brand">연습 드릴</h1>
          <p className="mt-1 text-sm text-muted">
            숫자·조수사·지시어·형용사 활용·가나 변환·받아쓰기를 짧은 문제로 반복 연습합니다.
          </p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2">
          {DRILL_SETS.map((set: DrillSet) => (
            <Card key={set.kind} className="flex flex-col justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-ink">{set.title}</h2>
                  <Badge tone="muted">{set.questions.length}문항</Badge>
                </div>
                <p className="mt-2 text-sm text-muted">{set.description}</p>
              </div>
              <Button type="button" size="sm" onClick={() => drill.start(set.kind)}>시작하기</Button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (drill.finished) {
    const wrong = drill.results.filter((entry) => !entry.correct);
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold text-brand">{drill.set.title} 결과</h1>
          <p className="mt-1 text-sm text-muted">
            {drill.total}문항 중 <strong className="text-ink">{drill.correctCount}문항</strong>을 맞혔습니다.
          </p>
        </header>
        <Card className="space-y-3 p-5">
          {wrong.length === 0 ? (
            <p className="text-sm font-semibold text-success">틀린 문제가 없습니다. 다음 드릴로 넘어가도 좋아요.</p>
          ) : (
            wrong.map((entry) => (
              <div key={entry.question.id} className="rounded-card border border-border bg-background p-3">
                <p className="font-jp text-sm font-bold text-ink">{entry.question.prompt}</p>
                <p className="mt-1 text-xs text-muted">내 답: {entry.input || '(입력 없음)'} · 정답: {entry.question.answer}</p>
                <p className="mt-1 text-xs text-muted">{entry.question.explanation}</p>
              </div>
            ))
          )}
        </Card>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={drill.restart}>다시 풀기</Button>
          <Button type="button" variant="outline" onClick={drill.exit}>다른 연습 고르기</Button>
        </div>
      </div>
    );
  }

  const question = drill.current;
  if (!question) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-brand">{drill.set.title}</h1>
          <p className="mt-1 text-xs text-muted">{drill.set.description}</p>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={drill.exit}>그만하기</Button>
      </header>
      {drill.set.table && <DrillReferenceTable table={drill.set.table} />}
      <DrillQuestionCard
        key={question.id}
        set={drill.set}
        question={question}
        position={drill.index + 1}
        total={drill.total}
        revealed={drill.revealed}
        selected={drill.results[drill.results.length - 1]?.input ?? null}
        onSubmit={drill.submit}
        onNext={drill.next}
      />
    </div>
  );
}
