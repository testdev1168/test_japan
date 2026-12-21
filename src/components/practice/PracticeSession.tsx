import { useEffect, useState } from 'react';
import type { PracticeQuestion, PracticeResult, ReviewRating, UserProgress } from '@/types';
import { getWordById } from '@/data';
import { getQuestionKindLabel, isAcceptedAnswer } from '@/utils/practice';
import { speakJapanese, stopJapanese } from '@/utils/tts';
import { usePracticeKeyboard } from '@/hooks/usePracticeKeyboard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { ConjugationHint } from '@/components/words/ConjugationHint';
import { WordAudioButtons } from '@/components/words/WordAudioButtons';
import { SrsRatingBar } from './SrsRatingBar';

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
  const [queue, setQueue] = useState<PracticeQuestion[]>(questions);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [results, setResults] = useState<PracticeResult[]>([]);
  const [finished, setFinished] = useState(false);
  const current = queue[index];
  const currentWord = current ? getWordById(current.wordId) : undefined;
  const showKoreanReading = progress.settings.showKoreanReading;

  function recordAnswer(correct: boolean) {
    if (!current || feedback !== null) return;
    setFeedback(correct);
    setResults((currentResults) => [...currentResults, {
      questionId: current.id,
      wordId: current.wordId,
      kind: current.kind,
      correct,
    }]);
    if (!correct && !current.isRetry) {
      setQueue((currentQueue) => [...currentQueue, { ...current, id: `${current.id}-retry`, isRetry: true }]);
    }
  }

  function checkAnswer() {
    if (!current || !currentWord || feedback !== null) return;
    if (current.kind === 'typing' && !input.trim()) return;
    if (current.kind !== 'typing' && !selected) return;
    const correct = current.kind === 'typing'
      ? isAcceptedAnswer(input, currentWord)
      : selected === current.answer;
    recordAnswer(correct);
  }

  function revealAnswer() {
    if (!current || feedback !== null) return;
    recordAnswer(false);
  }

  function next() {
    if (feedback === null || !current) return;
    if (index + 1 >= queue.length) {
      setFinished(true);
      onComplete(results);
      return;
    }
    setIndex((currentIndex) => currentIndex + 1);
    setSelected(null);
    setInput('');
    setFeedback(null);
  }

  function rate(rating: ReviewRating) {
    if (!current || !currentWord || feedback === null) return;
    onAnswer(current.wordId, feedback, rating);
    next();
  }

  function handleSpace() {
    if (!current || !currentWord || finished) return;
    if (current.kind === 'listening' || feedback !== null) {
      speakJapanese(currentWord.kanaReading || currentWord.japanese, 0.9);
      return;
    }
    revealAnswer();
  }

  useEffect(() => {
    if (current?.kind === 'listening' && currentWord) {
      speakJapanese(currentWord.kanaReading || currentWord.japanese, 0.9);
    }
    return () => stopJapanese();
  }, [current?.id, current?.kind, currentWord]);

  usePracticeKeyboard({
    enabled: !finished && !!current && !!currentWord,
    canRate: feedback !== null && !finished,
    onSpace: handleSpace,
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

  if (finished) {
    const correctCount = results.filter((result) => result.correct).length;
    const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;
    return (
      <Card className="mx-auto max-w-xl p-6 text-center sm:p-8">
        <p className="text-5xl" aria-hidden>{accuracy >= 80 ? '🎉' : accuracy >= 50 ? '💪' : '🌱'}</p>
        <h2 className="mt-4 text-2xl font-bold text-brand">학습 완료!</h2>
        <p className="mt-2 text-sm text-muted">답안마다 다음 복습일이 새로 계산됐어요.</p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-button bg-accent/10 p-4">
            <p className="text-2xl font-bold text-accent">{accuracy}%</p>
            <p className="text-xs text-muted">정답률</p>
          </div>
          <div className="rounded-button bg-success/10 p-4">
            <p className="text-2xl font-bold text-success">{correctCount}</p>
            <p className="text-xs text-muted">정답</p>
          </div>
          <div className="rounded-button bg-danger/10 p-4">
            <p className="text-2xl font-bold text-danger">{results.length - correctCount}</p>
            <p className="text-xs text-muted">다시 보기</p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={onExit}>학습 홈으로</Button>
          <Button type="button" onClick={onRestart}>같은 모드 다시 하기</Button>
        </div>
      </Card>
    );
  }

  const completionPercent = queue.length > 0 ? Math.round((results.length / queue.length) * 100) : 0;
  const showReadingGuide = current.kind === 'multiple-choice' || feedback !== null;
  const canCheck = current.kind === 'typing' ? !!input.trim() : !!selected;
  const correctAnswer = current.kind === 'typing'
    ? `${currentWord.kanaReading} (${currentWord.romaji})`
    : current.answer;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onExit}>← 학습 홈</Button>
        <div className="flex items-center gap-2">
          <Badge tone="accent">{getQuestionKindLabel(current.kind)}</Badge>
          <span className="text-sm font-bold text-muted">{index + 1}/{queue.length}</span>
        </div>
      </div>
      <div className="flex justify-end">
        <KoreanReadingToggle checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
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
          <form onSubmit={(event) => { event.preventDefault(); checkAnswer(); }}>
            <label htmlFor="practice-answer" className="mb-2 block text-sm font-semibold text-ink">읽기 입력</label>
            <input
              id="practice-answer"
              value={input}
              onChange={(event) => setInput(event.target.value)}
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
                  onClick={() => setSelected(option)}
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
            <Button type="button" className="min-h-12 w-full" disabled={!canCheck} onClick={checkAnswer}>정답 확인</Button>
            <p className="mt-2 text-center text-xs text-muted">Space: {current.kind === 'listening' ? '발음 다시 듣기' : '정답 보기'}</p>
          </div>
        ) : (
          <div className={`mt-6 rounded-card border p-4 ${feedback ? 'border-success/40 bg-success/10' : 'border-danger/40 bg-danger/10'}`}>
            <p className={`font-bold ${feedback ? 'text-success' : 'text-danger'}`}>
              {feedback ? '정답입니다!' : current.isRetry ? '다시 한번 확인해 보세요.' : '아쉬워요. 이 단어는 한 번 더 출제돼요.'}
            </p>
            <p className="mt-2 text-sm font-semibold text-ink">정답: {correctAnswer}</p>
            <p className="mt-1 text-sm text-muted">{current.explanation}</p>
            {current.example && <p className="mt-2 text-sm text-muted">{current.example.japanese} — {current.example.korean}</p>}
            <ConjugationHint hint={current.example?.conjugationHint} />
            <SrsRatingBar progress={progress.wordProgress[current.wordId]} onRate={rate} className="mt-4" />
            <p className="mt-2 text-center text-xs text-muted">1~4 키로 평가하고 다음 문제로 이동해요 · Space: 발음 듣기</p>
          </div>
        )}
      </Card>
    </div>
  );
}
