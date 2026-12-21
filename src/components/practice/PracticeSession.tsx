// 문제 풀이 세션의 공통 레이아웃과 음성·단축키를 연결하는 컴포넌트
import { useEffect } from 'react';
import type { PracticeQuestion, PracticeResult, ReviewRating, UserProgress } from '@/types';
import { getQuestionKindLabel } from '@/utils/practice';
import { stopJapanese } from '@/utils/tts';
import { usePracticeKeyboard } from '@/hooks/usePracticeKeyboard';
import { usePracticeSession } from '@/hooks/usePracticeSession';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { QuestionCard } from './QuestionCard';
import { SessionResult } from './SessionResult';

interface PracticeSessionProps {
  title: string;
  questions: PracticeQuestion[];
  progress: UserProgress;
  onAnswer: (wordId: string, correct: boolean, rating: ReviewRating) => void;
  onExit: () => void;
  onRestart: () => void;
  onComplete: (results: PracticeResult[]) => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

export function PracticeSession({
  title,
  questions,
  progress,
  onAnswer,
  onExit,
  onRestart,
  onComplete,
  onShowKoreanReadingChange,
}: PracticeSessionProps) {
  const {
    current,
    currentWord,
    queueLength,
    index,
    selected,
    setSelected,
    input,
    setInput,
    feedback,
    results,
    finished,
    checkAnswer,
    revealAnswer,
    rate,
  } = usePracticeSession({ questions, onAnswer, onComplete });

  useEffect(() => () => stopJapanese(), [current?.id]);

  usePracticeKeyboard({
    enabled: !finished && !!current && !!currentWord,
    canRate: feedback !== null && !finished,
    onSpace: current && current.kind !== 'listening' && feedback === null ? revealAnswer : undefined,
    onRate: rate,
  });

  if (!current || !currentWord) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted">출제할 수 있는 문제가 없어요.</p>
        <Button type="button" className="mt-4" onClick={onExit}>학습 홈으로</Button>
      </Card>
    );
  }

  if (finished) return <SessionResult results={results} onExit={onExit} onRestart={onRestart} />;

  const completionPercent = queueLength > 0 ? Math.round((results.length / queueLength) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onExit}>← 학습 홈</Button>
        <div className="flex items-center gap-2">
          <Badge tone="accent">{getQuestionKindLabel(current.kind)}</Badge>
          <span className="text-sm font-bold text-muted">{index + 1}/{queueLength}</span>
        </div>
      </div>
      <div className="flex justify-end">
        <KoreanReadingToggle checked={progress.settings.showKoreanReading} onChange={onShowKoreanReadingChange} />
      </div>
      <div>
        <div className="mb-2 flex justify-between text-xs font-semibold text-muted">
          <span>{title}</span>
          <span>{results.length}문제 완료</span>
        </div>
        <div className="h-2 overflow-hidden rounded-badge bg-black/10">
          <div className="h-full rounded-badge bg-accent transition-all" style={{ width: `${completionPercent}%` }} />
        </div>
      </div>
      <QuestionCard
        current={current}
        currentWord={currentWord}
        selected={selected}
        input={input}
        feedback={feedback}
        showKoreanReading={progress.settings.showKoreanReading}
        wordProgress={progress.wordProgress[current.wordId]}
        onSelectedChange={setSelected}
        onInputChange={setInput}
        onCheck={checkAnswer}
        onRate={rate}
      />
    </div>
  );
}
