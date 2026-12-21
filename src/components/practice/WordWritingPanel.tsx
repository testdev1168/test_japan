// 단어 카드 세션의 글자 선택, 필기 캔버스와 채점 결과를 렌더링하는 컴포넌트
import { useEffect, useMemo, useState } from 'react';
import type { Word } from '@/types';
import { useWritingPractice } from '@/hooks/useWritingPractice';
import { countSkippedWritingCharacters, getWritingCharacters } from '@/utils/kana-writing';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WritingCanvas } from '@/components/kana/WritingCanvas';

interface WordWritingPanelProps {
  word: Word;
  onRecordPractice: (score: number) => void;
}

export function WordWritingPanel({ word, onRecordPractice }: WordWritingPanelProps) {
  const [characterIndex, setCharacterIndex] = useState(0);
  const [guideKey, setGuideKey] = useState(0);
  const characters = useMemo(() => getWritingCharacters(word), [word]);
  const currentCharacter = characters[characterIndex] ?? characters[0];
  const skippedCharacters = countSkippedWritingCharacters(word);
  const {
    canvasRef,
    strokeCount,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    score,
    reset,
    scoreDrawing,
  } = useWritingPractice({
    kana: currentCharacter?.kana ?? '',
    expectedStrokeCount: currentCharacter?.strokeCount ?? 0,
    onRecordPractice,
  });

  useEffect(() => {
    reset();
    setGuideKey(0);
  }, [characterIndex, currentCharacter?.kana, reset]);

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-ink">획순에 맞춰 쓰기 <span className="font-normal text-muted">(가나)</span></h2>
          {currentCharacter && <p className="mt-1 text-xs text-muted">현재 글자 <span className="font-jp font-bold text-brand">{currentCharacter.kana}</span> · 권장 {currentCharacter.strokeCount}획</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={reset} disabled={!currentCharacter}>지우기</Button>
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
          <WritingCanvas
            canvasRef={canvasRef}
            kana={currentCharacter.kana}
            strokes={currentCharacter.strokes}
            guideKey={guideKey}
            overlayKey={`${word.id}-${characterIndex}-${currentCharacter.kana}-${guideKey}`}
            animate={guideKey > 0}
            grid="thirds"
            className="mt-4 max-w-[320px]"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          />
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
  );
}
