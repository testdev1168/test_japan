import { useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { KanaScore } from '@/types';
import { KANA_ROWS, kanaOfRow, type KanaChar } from '@/data/kana';
import { useDrawing } from '@/hooks/useDrawing';
import { evaluateKanaDrawing } from '@/utils/kana-score';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { WordAudioButtons } from '@/components/words/WordAudioButtons';
import { StrokeOverlay } from './StrokeOverlay';

interface KanaPracticeProps {
  chars: KanaChar[];
  onRecordPractice: (score: number) => void;
}

export function KanaPractice({ chars, onRecordPractice }: KanaPracticeProps) {
  const [row, setRow] = useState(KANA_ROWS[0]);
  const [kana, setKana] = useState('');
  const [guideKey, setGuideKey] = useState(0);
  const [score, setScore] = useState<KanaScore | null>(null);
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

  const rowChars = useMemo(() => kanaOfRow(chars, row), [chars, row]);
  const current = rowChars.find((char) => char.kana === kana) ?? rowChars[0];
  const audioWord = useMemo(() => ({
    id: `kana-${current.kana}`,
    japanese: current.kana,
    kanaReading: current.kana,
    reading: current.ko,
    meaning: current.romaji,
    romaji: current.romaji,
    category: '기타' as const,
    emoji: 'あ',
    memorized: false,
    partOfSpeech: 'expression' as const,
    examples: [],
    relatedWordIds: [],
    contentStatus: 'basic' as const,
  }), [current]);

  useEffect(() => {
    clear();
    setScore(null);
  }, [current.kana, clear]);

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
    if (!canvas) return;
    const result = evaluateKanaDrawing(canvas, current.kana, current.strokeCount, strokeCount, pointerType);
    setScore(result);
    if (strokeCount > 0) onRecordPractice(result.total);
  };

  return (
    <section className="space-y-6 rounded-card border border-border bg-surface p-4 shadow-card sm:p-6">
      <div>
        <h2 className="text-lg font-bold">쓰기 연습과 채점</h2>
        <p className="text-sm text-muted">행과 글자를 고르고 윤곽을 따라 써보세요. 모양과 획 수로 점수를 매겨드려요.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {KANA_ROWS.map((rowName) => (
          <button
            key={rowName}
            type="button"
            onClick={() => { setRow(rowName); setKana(''); setScore(null); }}
            className={`whitespace-nowrap rounded-button px-3 py-2 text-xs font-bold transition ${row === rowName ? 'bg-accent text-white shadow-sm' : 'border border-border bg-surface text-muted hover:border-accent hover:text-accent'}`}
          >
            {rowName}행
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {rowChars.map((char) => (
          <button
            key={char.kana}
            type="button"
            onClick={() => { setKana(char.kana); setScore(null); }}
            aria-pressed={current.kana === char.kana}
            className={`flex h-11 w-11 items-center justify-center rounded-button border font-jp text-lg font-bold transition ${current.kana === char.kana ? 'border-accent bg-accent text-white' : 'border-border bg-surface text-ink hover:border-accent'}`}
          >
            {char.kana}
          </button>
        ))}
      </div>

      <div className="mx-auto w-full max-w-md rounded-card bg-background p-4">
        <div className="relative mx-auto h-52 w-52 overflow-hidden rounded-card border border-border bg-surface sm:h-64 sm:w-64">
          <span className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-border" />
          <span className="pointer-events-none absolute left-0 top-1/2 h-px w-full bg-border" />
          <span className="pointer-events-none absolute inset-3 border border-dashed border-border" />
          <StrokeOverlay key={guideKey} kana={current.kana} strokes={current.strokes} animate={guideKey > 0} />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <Badge tone="accent">권장 {current.strokeCount}획</Badge>
          <Badge tone="muted">{current.romaji} · {current.ko}</Badge>
          <Button type="button" size="sm" variant="outline" onClick={() => setGuideKey((key) => key + 1)}>{current.strokes?.length ? '▶ 획순 보기' : '▶ 윤곽 보기'}</Button>
        </div>
        <div className="mt-4 flex justify-center">
          <WordAudioButtons word={audioWord} compact />
        </div>
        {current.tip && <p className="mt-4 rounded-button bg-surface p-3 text-sm text-muted">💡 {current.tip}</p>}
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-ink">직접 써보기</p>
            <p className="text-xs text-muted">현재 {strokeCount}획 그림</p>
          </div>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={clearCanvas}>지우기</Button>
            <Button type="button" size="sm" onClick={scoreDrawing}>채점하기</Button>
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-card border border-border bg-surface">
          <span className="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-border" />
          <span className="pointer-events-none absolute left-0 top-1/2 h-px w-full bg-border" />
          <span className="pointer-events-none absolute inset-3 border border-dashed border-border" />
          <StrokeOverlay kana={current.kana} strokes={current.strokes} />
          <canvas
            ref={canvasRef}
            width={600}
            height={600}
            className="kana-write-canvas absolute inset-0 h-full w-full touch-none"
            onPointerDown={handlePointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            aria-label={`${current.kana} 필기 캔버스`}
          />
        </div>
      </div>

      {score && (
        <div className="rounded-card border border-accent/30 bg-accent/5 p-4" role="status">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-muted">필기 점수</p>
              <p className="text-3xl font-bold text-accent">{score.total}점</p>
            </div>
            <p className="max-w-md text-sm leading-6 text-ink">{score.feedback}</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { label: '글자 포함도', value: score.coverage },
              { label: '위치 정확도', value: score.precision },
              { label: '획 수 일치도', value: score.strokeScore },
            ].map((item) => (
              <div key={item.label} className="rounded-button bg-surface p-3">
                <div className="flex justify-between text-xs font-semibold text-muted"><span>{item.label}</span><span>{item.value}점</span></div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-badge bg-black/10"><div className="h-full rounded-badge bg-accent" style={{ width: `${item.value}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
