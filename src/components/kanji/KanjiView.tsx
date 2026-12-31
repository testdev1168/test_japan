// 한자 학습 — 기초 한자의 음·훈과 예시, 쓰기 연습과 읽기 문제를 제공하는 화면
import { useMemo, useState } from 'react';
import type { KanjiEntry } from '@/data/kanji';
import { KANJI, createKanjiQuiz } from '@/data/kanji';
import { isDrillAnswerCorrect } from '@/utils/drill';
import { useWritingPractice } from '@/hooks/useWritingPractice';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WritingCanvas } from '@/components/kana/WritingCanvas';

interface KanjiViewProps {
  onRecordPractice: (score: number) => void;
}

function KanjiDetail({ entry, onRecordPractice }: { entry: KanjiEntry; onRecordPractice: (score: number) => void }) {
  const {
    canvasRef, strokeCount, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, score, reset, scoreDrawing,
  } = useWritingPractice({
    kana: entry.kanji,
    expectedStrokeCount: entry.strokeCount,
    onRecordPractice,
  });

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-jp text-5xl font-extrabold text-ink">{entry.kanji}</p>
          <p className="mt-2 text-sm text-muted">음 {entry.onyomi} · 훈 {entry.kunyomi || '없음'} · {entry.meaning}</p>
          <p className="mt-1 text-xs text-muted">{entry.strokeCount}획</p>
        </div>
        <Badge tone="muted">획순 안내 미지원</Badge>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {entry.examples.map((example) => (
          <div key={example.japanese} className="rounded-card border border-border bg-background p-3">
            <p className="font-jp text-sm font-bold text-ink">{example.japanese}</p>
            <p className="mt-1 text-xs text-muted">{example.korean}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-ink">따라 쓰기</p>
          <p className="text-xs text-muted">지금까지 {strokeCount}획</p>
        </div>
        <WritingCanvas
          canvasRef={canvasRef}
          kana={entry.kanji}
          grid="thirds"
          className="max-w-sm"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
        />
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" size="sm" onClick={scoreDrawing} disabled={strokeCount === 0}>채점</Button>
          <Button type="button" size="sm" variant="outline" onClick={reset}>지우기</Button>
        </div>
        {score && (
          <p className="text-center text-sm font-semibold text-ink" role="status">
            {score.total}점 · {score.feedback}
          </p>
        )}
      </div>
    </Card>
  );
}

export function KanjiView({ onRecordPractice }: KanjiViewProps) {
  const questions = useMemo(() => createKanjiQuiz(), []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState<string | null>(null);
  const active = KANJI.find((entry) => entry.id === activeId) ?? null;
  const question = questions[index];

  if (active) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Button type="button" size="sm" variant="ghost" onClick={() => setActiveId(null)}>← 한자 목록</Button>
        <KanjiDetail entry={active} onRecordPractice={onRecordPractice} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h2 className="text-xl font-extrabold text-brand">한자</h2>
        <p className="mt-1 text-sm text-muted">
          기초 한자 {KANJI.length}자의 음·훈을 확인하고, 빈 캔버스에 직접 써 봐요. 획순 안내는 아직 없습니다.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {KANJI.map((entry) => (
          <Card key={entry.id} className="p-3">
            <button type="button" className="flex w-full flex-col items-center gap-1" onClick={() => setActiveId(entry.id)}>
              <span className="font-jp text-3xl font-extrabold text-ink">{entry.kanji}</span>
              <span className="text-xs text-muted">{entry.meaning}</span>
            </button>
          </Card>
        ))}
      </div>

      {question && (
        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-ink">읽기 확인</h3>
            <p className="text-xs text-muted">{index + 1} / {questions.length}</p>
          </div>
          <p className="font-jp text-2xl font-extrabold text-ink">{question.prompt}</p>
          <p className="text-xs text-muted">{question.hint}</p>
          <div className="grid gap-2">
            {question.options?.map((option) => {
              const revealed = input !== null;
              const isAnswer = revealed && option === question.answer;
              const isWrong = revealed && option === input && option !== question.answer;
              return (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={isAnswer ? 'accent' : 'outline'}
                  className={`justify-start font-jp ${isWrong ? 'border-danger text-danger' : ''}`}
                  disabled={revealed}
                  onClick={() => setInput(option)}
                >
                  {option}
                </Button>
              );
            })}
          </div>
          {input !== null && (
            <div className="rounded-card border border-border bg-background p-3">
              <p className="text-sm font-semibold text-ink">
                {isDrillAnswerCorrect(question, input) ? '정답입니다!' : `정답: ${question.answer}`}
              </p>
              <p className="mt-1 text-xs text-muted">{question.explanation}</p>
              <div className="mt-2 flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="accent"
                  onClick={() => {
                    setInput(null);
                    setIndex((value) => (value + 1) % questions.length);
                  }}
                >
                  다음 한자
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
