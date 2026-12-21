import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { KanaScore, ReviewRating, UserProgress, Word } from '@/types';
import { PART_OF_SPEECH_LABELS } from '@/data/word-meta';
import { useDrawing } from '@/hooks/useDrawing';
import { usePracticeKeyboard } from '@/hooks/usePracticeKeyboard';
import { countSkippedWritingCharacters, getWritingCharacters } from '@/utils/kana-writing';
import { evaluateKanaDrawing } from '@/utils/kana-score';
import { speakJapanese, stopJapanese } from '@/utils/tts';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { KoreanReadingToggle } from '@/components/ui/KoreanReadingToggle';
import { ConjugationHint } from '@/components/words/ConjugationHint';
import { StrokeOverlay } from '@/components/kana/StrokeOverlay';
import { SrsRatingBar } from './SrsRatingBar';

interface WordStudySessionProps {
  words: Word[];
  progress: UserProgress;
  onRate: (wordId: string, rating: ReviewRating) => void;
  onToggleFavorite: (wordId: string) => void;
  onRecordKanaPractice: (score: number) => void;
  onExit: () => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

export function WordStudySession({
  words,
  progress,
  onRate,
  onToggleFavorite,
  onRecordKanaPractice,
  onExit,
  onShowKoreanReadingChange,
}: WordStudySessionProps) {
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [characterIndex, setCharacterIndex] = useState(0);
  const [guideKey, setGuideKey] = useState(0);
  const [score, setScore] = useState<KanaScore | null>(null);
  const current = words[index];
  const characters = useMemo(() => current ? getWritingCharacters(current) : [], [current?.id]);
  const skippedCharacters = current ? countSkippedWritingCharacters(current) : 0;
  const currentCharacter = characters[characterIndex] ?? characters[0];
  const {
    canvasRef,
    strokeCount,
    pointerType,
    clear,
    onPointerDown: startDrawing,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  } = useDrawing();

  useEffect(() => {
    clear();
    setScore(null);
    setCharacterIndex(0);
    setGuideKey(0);
    return () => stopJapanese();
  }, [current?.id, clear]);

  useEffect(() => {
    clear();
    setScore(null);
    setGuideKey(0);
  }, [currentCharacter?.kana, clear]);

  function handleRate(rating: ReviewRating) {
    if (!current || finished) return;
    onRate(current.id, rating);
    if (index + 1 >= words.length) setFinished(true);
    else setIndex((currentIndex) => currentIndex + 1);
  }

  usePracticeKeyboard({
    enabled: !finished && !!current,
    canRate: !finished && !!current,
    onSpace: () => {
      if (current) speakJapanese(current.kanaReading || current.japanese, 0.9);
    },
    onRate: handleRate,
  });

  if (!current) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted">학습할 단어가 없어요.</p>
        <Button type="button" className="mt-4" onClick={onExit}>학습 홈으로</Button>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <p className="text-5xl" aria-hidden>🎉</p>
        <h2 className="mt-4 text-2xl font-extrabold text-brand">단어 카드 학습 완료!</h2>
        <p className="mt-2 text-sm text-muted">{words.length}단어의 발음·쓰기·SRS 평가를 마쳤어요.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="outline" onClick={onExit}>학습 홈으로</Button>
          <Button type="button" onClick={() => { setIndex(0); setFinished(false); }}>다시 학습하기</Button>
        </div>
      </Card>
    );
  }

  const favorite = progress.favoriteWordIds.includes(current.id);
  const example = current.examples[0];
  const showKoreanReading = progress.settings.showKoreanReading;
  const progressPercent = Math.round(((index + 1) / words.length) * 100);

  const clearCanvas = () => {
    clear();
    setScore(null);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    setScore(null);
    startDrawing(event);
  };

  const scoreDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentCharacter) return;
    const result = evaluateKanaDrawing(canvas, currentCharacter.kana, currentCharacter.strokeCount, strokeCount, pointerType);
    setScore(result);
    if (strokeCount > 0) onRecordKanaPractice(result.total);
  };

  return (
    <div
      className="mx-auto max-w-3xl space-y-4"
      style={{ paddingBottom: 'calc(10rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onExit} aria-label="뒤로가기">←</Button>
          <h1 className="text-sm font-extrabold text-brand">일본어 N5 단어 · 쓰기</h1>
          <div className="flex items-center gap-2">
            <span className="rounded-badge bg-brand/5 px-2.5 py-1 text-xs font-bold text-muted">{index + 1} / {words.length}</span>
            <button
              type="button"
              onClick={() => onToggleFavorite(current.id)}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-brand/5 ${favorite ? 'text-coral-ink' : 'text-muted'}`}
              aria-label={favorite ? '북마크 해제' : '북마크 추가'}
              aria-pressed={favorite}
            >
              {favorite ? '★' : '☆'}
            </button>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-badge bg-brand/10">
          <div className="h-full rounded-badge bg-brand transition-all" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="mt-3 flex justify-end">
          <KoreanReadingToggle checked={showKoreanReading} onChange={onShowKoreanReadingChange} />
        </div>
      </div>

      <Card className="p-6 text-center sm:p-8">
        <p className="font-jp text-lg font-medium text-muted">{current.kanaReading}</p>
        <h2 className="font-jp mt-2 text-5xl font-extrabold tracking-tight text-brand sm:text-6xl">{current.japanese}</h2>
        <p className="mt-3 text-lg font-medium text-muted">
          {current.meaning} <span className="text-sm">[{PART_OF_SPEECH_LABELS[current.partOfSpeech]}]</span>
        </p>
        <p className="mt-2 text-sm text-muted">
          {showKoreanReading && <>{current.reading} · </>}<span className="italic">{current.romaji}</span>
        </p>
        <Button
          type="button"
          className="mt-5 rounded-full bg-brand px-5 text-white"
          onClick={() => speakJapanese(current.kanaReading || current.japanese, 0.9)}
        >
          🔊 발음 듣기
        </Button>
        <div className="mt-6 border-t border-border pt-4">
          <p className="font-jp text-base font-semibold leading-7 text-ink">{example?.japanese ?? '예문이 준비 중인 단어예요.'}</p>
          <p className="mt-1 text-sm leading-6 text-muted">{example?.korean ?? '예문 번역이 준비 중이에요.'}</p>
          <ConjugationHint hint={example?.conjugationHint} />
        </div>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-ink">획순에 맞춰 쓰기 <span className="font-normal text-muted">(가나)</span></h2>
            {currentCharacter && <p className="mt-1 text-xs text-muted">현재 글자 <span className="font-jp font-bold text-brand">{currentCharacter.kana}</span> · 권장 {currentCharacter.strokeCount}획</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={clearCanvas} disabled={!currentCharacter}>지우기</Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setGuideKey((key) => key + 1)} disabled={!currentCharacter}>
              {currentCharacter?.strokes?.length ? '획순 보기' : '윤곽 보기'}
            </Button>
            <Button type="button" size="sm" onClick={scoreDrawing} disabled={!currentCharacter || strokeCount === 0}>채점하기</Button>
          </div>
        </div>

        {characters.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {characters.map((character, charIndex) => (
              <button
                key={`${character.kana}-${charIndex}`}
                type="button"
                onClick={() => setCharacterIndex(charIndex)}
                aria-pressed={charIndex === characterIndex}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-button border font-jp text-lg font-bold transition ${charIndex === characterIndex ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-muted'}`}
              >
                {character.kana}
              </button>
            ))}
          </div>
        )}

        {currentCharacter ? (
          <>
            <div className="relative mx-auto mt-4 aspect-square w-full max-w-[320px] overflow-hidden rounded-card border border-border bg-surface">
              <span className="pointer-events-none absolute left-1/3 top-0 h-full w-px bg-border/70" />
              <span className="pointer-events-none absolute left-2/3 top-0 h-full w-px bg-border/70" />
              <span className="pointer-events-none absolute left-0 top-1/3 h-px w-full bg-border/70" />
              <span className="pointer-events-none absolute left-0 top-2/3 h-px w-full bg-border/70" />
              <span className="pointer-events-none absolute inset-2 border border-dashed border-border" />
              <StrokeOverlay key={`${current.id}-${currentCharacter.kana}-${guideKey}`} kana={currentCharacter.kana} strokes={currentCharacter.strokes} animate={guideKey > 0} />
              <canvas
                ref={canvasRef}
                width={600}
                height={600}
                className="kana-write-canvas absolute inset-0 h-full w-full touch-none"
                onPointerDown={handlePointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                aria-label={`${currentCharacter.kana} 필기 캔버스`}
              />
            </div>
            <p className="mt-3 text-center text-xs leading-5 text-muted">
              직접 써보세요 · {characterIndex + 1}/{characters.length}글자 · 현재 {strokeCount}획 그림
            </p>
          </>
        ) : (
          <p className="mt-4 rounded-card bg-background p-4 text-center text-sm leading-6 text-muted">쓰기 가이드를 제공하지 않는 문자여서 발음과 SRS 복습만 제공해요.</p>
        )}

        {skippedCharacters > 0 && (
          <p className="mt-3 text-center text-[11px] leading-5 text-muted">지원하지 않는 {skippedCharacters}글자는 쓰기 가이드에서 제외했어요.</p>
        )}

        {score && (
          <div className="mt-4 rounded-card border border-accent/20 bg-accent/5 p-4" role="status">
            <div className="flex items-center justify-between gap-3">
              <p className="text-2xl font-extrabold text-brand">{score.total}점</p>
              <Badge tone="accent">{score.strokeCount}/{score.expectedStrokeCount}획</Badge>
            </div>
            <p className="mt-2 text-sm leading-6 text-ink">{score.feedback}</p>
          </div>
        )}
      </Card>

      <p className="text-center text-[11px] text-muted">Space: 발음 듣기 · 1~4: SRS 평가 후 다음 단어</p>
      <SrsRatingBar progress={progress.wordProgress[current.id]} onRate={handleRate} fixed />
    </div>
  );
}
