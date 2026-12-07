import { useEffect, useMemo, useState } from 'react';
import { KANA_ROWS, kanaOfRow, type KanaChar } from '@/data/kana';
import { useDrawing } from '@/hooks/useDrawing';
import { speakJapanese } from '@/utils/tts';
import { StrokeOverlay } from './StrokeOverlay';

interface KanaPracticeProps {
  chars: KanaChar[];
}

/** 쓰기 연습 — 큰 글자 + 획순 가이드 + 들어보기 + 따라 그리는 캔버스 */
export function KanaPractice({ chars }: KanaPracticeProps) {
  const [row, setRow] = useState(KANA_ROWS[0]);
  const [kana, setKana] = useState('');
  const { canvasRef, clear, onPointerDown, onPointerMove, onPointerUp, onPointerCancel } = useDrawing();

  const rowChars = useMemo(() => kanaOfRow(chars, row), [chars, row]);
  const current = rowChars.find((k) => k.kana === kana) ?? rowChars[0];

  // 다른 글자를 선택하면 그린 선 자동 삭제
  useEffect(() => {
    clear();
  }, [current.kana, clear]);

  const pickRow = (r: string) => {
    setRow(r);
    setKana('');
  };

  return (
    <section className="space-y-4 rounded-card border border-border bg-surface p-4 shadow-card sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-brand">쓰기 연습</h2>
        <p className="text-sm text-muted">행을 고르고 글자를 선택한 뒤, 획순을 보고 아래 캔버스에 따라 써보세요.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {KANA_ROWS.map((r) => (
          <button
            key={r}
            onClick={() => pickRow(r)}
            className={`whitespace-nowrap rounded-badge px-3 py-1.5 text-xs font-bold transition ${
              row === r ? 'bg-accent text-white shadow-sm' : 'border border-border bg-background text-muted hover:text-ink'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {rowChars.map((k) => (
          <button
            key={k.kana}
            onClick={() => setKana(k.kana)}
            className={`flex h-9 w-9 items-center justify-center rounded-button border font-jp text-base font-bold transition sm:h-11 sm:w-11 sm:text-lg ${
              current.kana === k.kana
                ? 'border-accent bg-accent text-white shadow-sm'
                : 'border-border bg-surface text-ink hover:border-accent hover:text-accent'
            }`}
          >
            {k.kana}
          </button>
        ))}
        <span className="ml-1 text-xs font-semibold text-muted">{row}행</span>
      </div>

      <div className="mx-auto w-full max-w-sm rounded-card border border-border bg-background p-3 sm:p-4">
        <div className="relative mx-auto flex h-44 w-44 items-center justify-center sm:h-56 sm:w-56 md:h-64 md:w-64">
          <span className="font-jp select-none text-[80px] font-bold leading-none text-ink sm:text-[110px] md:text-[130px]">
            {current.kana}
          </span>
          {current.strokes && <StrokeOverlay strokes={current.strokes} />}
        </div>
        <div className="mt-4 flex flex-col items-center gap-3">
          <button
            onClick={() => speakJapanese(current.kana)}
            className="rounded-badge border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-ink shadow-card transition hover:border-accent hover:text-accent active:scale-95"
          >
            🔊 들어보기
          </button>
          <span className="text-2xl font-bold text-accent">{current.romaji}</span>
        </div>
        {current.tip && (
          <div className="mt-4 flex items-start gap-2 rounded-button bg-background px-3 py-2.5 text-sm text-muted">
            <span aria-hidden>⚓</span>
            <span className="font-medium">{current.tip}</span>
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-bold text-ink">직접 써보기</p>
          <button
            onClick={clear}
            className="rounded-button border border-border bg-surface px-3 py-1 text-xs font-semibold text-muted transition hover:border-danger hover:text-danger"
          >
            지우기
          </button>
        </div>
        <div className="relative h-44 w-full overflow-hidden rounded-card border border-dashed border-border bg-surface sm:h-56">
          <span className="font-jp pointer-events-none absolute inset-0 flex select-none items-center justify-center text-[100px] font-bold text-ink/10 sm:text-[130px]">
            {current.kana}
          </span>
          <canvas
            ref={canvasRef}
            width={600}
            height={300}
            className="absolute inset-0 h-full w-full touch-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          />
        </div>
      </div>
    </section>
  );
}
